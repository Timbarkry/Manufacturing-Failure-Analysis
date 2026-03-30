export function pearsonCorrelation(x, y) {
  const n = x.length;
  if (n === 0) return 0;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
  const sumX2 = x.reduce((a, b) => a + b * b, 0);
  const sumY2 = y.reduce((a, b) => a + b * b, 0);
  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  return den === 0 ? 0 : num / den;
}

export function correlationMatrix(data, keys) {
  const arrays = keys.map((k) => data.map((d) => d[k]));
  const matrix = keys.map((_, i) =>
    keys.map((_, j) => pearsonCorrelation(arrays[i], arrays[j]))
  );
  return matrix;
}

export function detectCriticalZones(data, variable, numBins = 20) {
  const values = data.map((d) => d[variable]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return [];
  const binWidth = (max - min) / numBins;
  const overallFailureRate = data.filter((d) => d.target === 1).length / data.length;

  const zones = [];
  for (let i = 0; i < numBins; i++) {
    const binStart = min + i * binWidth;
    const binEnd = binStart + binWidth;
    const binData = data.filter(
      (d) => d[variable] >= binStart && (i === numBins - 1 ? d[variable] <= binEnd : d[variable] < binEnd)
    );
    if (binData.length < 10) continue;
    const failureRate = binData.filter((d) => d.target === 1).length / binData.length;
    if (failureRate > overallFailureRate * 2) {
      zones.push({ start: binStart, end: binEnd, failureRate });
    }
  }

  // Merge adjacent zones
  const merged = [];
  for (const zone of zones) {
    if (merged.length > 0 && zone.start <= merged[merged.length - 1].end + binWidth * 0.5) {
      merged[merged.length - 1].end = zone.end;
      merged[merged.length - 1].failureRate = Math.max(
        merged[merged.length - 1].failureRate,
        zone.failureRate
      );
    } else {
      merged.push({ ...zone });
    }
  }
  return merged;
}

export function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeRiskSummary(data, variables) {
  const failures = data.filter((d) => d.target === 1);
  const noFailures = data.filter((d) => d.target === 0);
  if (failures.length === 0 || noFailures.length === 0) return [];

  return variables.map((v) => {
    const failValues = failures.map((d) => d[v.key]);
    const noFailValues = noFailures.map((d) => d[v.key]);
    const failMean = mean(failValues);
    const noFailMean = mean(noFailValues);
    const failMedian = median(failValues);
    const noFailMedian = median(noFailValues);
    const zones = detectCriticalZones(data, v.key);

    return {
      ...v,
      failMean,
      noFailMean,
      failMedian,
      noFailMedian,
      diff: failMean - noFailMean,
      diffPercent: ((failMean - noFailMean) / noFailMean) * 100,
      criticalZones: zones,
    };
  });
}
