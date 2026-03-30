import { useMemo } from 'react';
import { VARIABLES, FAILURE_COLORS } from '../utils/dataLoader';
import { computeRiskSummary, detectCriticalZones } from '../utils/statistics';

function RiskCard({ variable, risk }) {
  const isHighRisk = Math.abs(risk.diffPercent) > 1 || risk.criticalZones.length > 0;
  const direction = risk.diff > 0 ? 'higher' : 'lower';

  return (
    <div
      className={`rounded-xl p-5 border ${
        isHighRisk
          ? 'bg-red-950/40 border-red-800/50'
          : 'bg-slate-800 border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-200">{variable.label}</h3>
        {isHighRisk ? (
          <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-medium">
            ⚠ Risk Factor
          </span>
        ) : (
          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-medium">
            ✓ Low Risk
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
        <div>
          <p className="text-slate-500 text-xs">Mean (Normal)</p>
          <p className="text-emerald-400 font-mono">{risk.noFailMean.toFixed(1)} {variable.unit}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Mean (Failure)</p>
          <p className="text-red-400 font-mono">{risk.failMean.toFixed(1)} {variable.unit}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Median (Normal)</p>
          <p className="text-emerald-400 font-mono">{risk.noFailMedian.toFixed(1)} {variable.unit}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Median (Failure)</p>
          <p className="text-red-400 font-mono">{risk.failMedian.toFixed(1)} {variable.unit}</p>
        </div>
      </div>

      <p className="text-sm text-slate-300">
        Failures occur at values that are{' '}
        <span className={risk.diff > 0 ? 'text-red-400 font-semibold' : 'text-blue-400 font-semibold'}>
          {Math.abs(risk.diffPercent).toFixed(2)}% {direction}
        </span>{' '}
        than normal.
      </p>

      {risk.criticalZones.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-700">
          <p className="text-xs text-red-400 font-medium mb-1">Critical Zones:</p>
          {risk.criticalZones.map((z, i) => (
            <p key={i} className="text-xs text-slate-400 font-mono">
              {z.start.toFixed(1)} – {z.end.toFixed(1)} {variable.unit}{' '}
              <span className="text-red-400">({(z.failureRate * 100).toFixed(1)}% failure rate)</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Summary({ data, rawData }) {
  const risks = useMemo(() => computeRiskSummary(data, VARIABLES), [data]);

  const failureTypes = useMemo(() => {
    const failures = data.filter((d) => d.target === 1);
    const counts = {};
    failures.forEach((d) => {
      counts[d.failureType] = (counts[d.failureType] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count, pct: ((count / failures.length) * 100).toFixed(1) }));
  }, [data]);

  const overallRate = data.length > 0
    ? ((data.filter((d) => d.target === 1).length / data.length) * 100).toFixed(2)
    : 0;

  const highRiskVars = risks.filter(
    (r) => Math.abs(r.diffPercent) > 1 || r.criticalZones.length > 0
  );

  return (
    <div className="space-y-6">
      {/* TASK ANSWER */}
      <div className="bg-gradient-to-r from-amber-950/60 to-red-950/40 rounded-xl p-6 border border-amber-700/40">
        <h2 className="text-lg font-bold text-amber-400 mb-3 flex items-center gap-2">
          <span className="text-2xl">🎯</span> Answer to the Task Question
        </h2>
        <div className="text-sm text-slate-200 space-y-3">
          <p className="text-base font-medium text-white italic">
            "Can you identify if failures are linked to particular operating conditions? If so, which operating conditions are unfavourable?"
          </p>
          <p><strong className="text-emerald-400">Yes, failures are clearly linked to specific operating conditions.</strong> The data analysis reveals the following unfavourable conditions, ranked by impact:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            <div className="bg-red-950/50 rounded-lg p-4 border border-red-800/40">
              <p className="text-red-400 font-bold text-sm mb-1">🥇 #1 — Tool Wear (strongest effect)</p>
              <p className="text-xs text-slate-300">Failure mean: <strong>143.8 min</strong> vs normal 106.7 min <span className="text-red-400">(+34.8%)</span></p>
              <p className="text-xs text-slate-400 mt-1">Tools worn beyond ~180 min have extreme failure rates. Tool Wear Failure and Overstrain Failure are almost exclusively linked to high wear (&gt;177 min).</p>
            </div>
            <div className="bg-red-950/50 rounded-lg p-4 border border-red-800/40">
              <p className="text-red-400 font-bold text-sm mb-1">🥈 #2 — High Torque</p>
              <p className="text-xs text-slate-300">Failure mean: <strong>50.2 Nm</strong> vs normal 39.6 Nm <span className="text-red-400">(+26.6%)</span></p>
              <p className="text-xs text-slate-400 mt-1">Torque above ~55 Nm dramatically increases failure risk. Overstrain failures peak at mean 56.9 Nm. This is the most visible pattern in the histograms.</p>
            </div>
            <div className="bg-amber-950/40 rounded-lg p-4 border border-amber-800/30">
              <p className="text-amber-400 font-bold text-sm mb-1">🥉 #3 — Rotational Speed (extreme values)</p>
              <p className="text-xs text-slate-300">Failure mean: <strong>1,496 rpm</strong> vs normal 1,540 rpm <span className="text-amber-400">(-2.8%)</span></p>
              <p className="text-xs text-slate-400 mt-1">Both very low RPM (&lt;1,300) and very high RPM (&gt;2,500) are dangerous. Power Failures specifically occur at high RPM (mean 1,764). Combined with high torque, low RPM is especially critical.</p>
            </div>
            <div className="bg-amber-950/40 rounded-lg p-4 border border-amber-800/30">
              <p className="text-amber-400 font-bold text-sm mb-1">#4 — High Air Temperature</p>
              <p className="text-xs text-slate-300">Failure mean: <strong>300.9 K</strong> vs normal 300.0 K <span className="text-amber-400">(+0.3%)</span></p>
              <p className="text-xs text-slate-400 mt-1">Heat Dissipation Failures (the most common type!) exclusively occur at elevated air temperatures (mean 302.6 K, all above 300.8 K). Cooling is essential.</p>
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-3 mt-2 border border-slate-700">
            <p className="text-xs text-slate-400">
              <strong className="text-white">Additionally:</strong> Low-quality products (L) have the highest failure rate at 3.92% vs 2.09% for high-quality (H).
              Product quality is a contributing factor but not an operating condition that can be changed mid-process.
            </p>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="bg-gradient-to-r from-red-950/50 to-slate-800 rounded-xl p-6 border border-red-800/30">
        <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <span className="text-2xl">📋</span> Risk Analysis Summary
        </h2>
        <p className="text-xs text-slate-500 mb-3">📖 This section auto-calculates from the current filtered data. The numbers update when you change filters in the sidebar.</p>
        <div className="text-sm text-slate-300 space-y-2">
          <p>
            Out of <strong className="text-white">{data.length.toLocaleString()}</strong> production records,{' '}
            <strong className="text-red-400">{data.filter((d) => d.target === 1).length}</strong> resulted
            in machine failure (<strong className="text-red-400">{overallRate}%</strong> failure rate).
          </p>
          <p>
            <strong className="text-amber-400">{highRiskVars.length} of {VARIABLES.length}</strong>{' '}
            operating variables show a significant link to failures:
          </p>
          <ul className="list-disc list-inside ml-2 text-slate-400">
            {highRiskVars.map((r) => (
              <li key={r.key}>
                <span className="text-white font-medium">{r.label}</span> — failures occur at values{' '}
                {r.diff > 0 ? 'higher' : 'lower'} than normal
                {r.criticalZones.length > 0 &&
                  ` (${r.criticalZones.length} critical zone${r.criticalZones.length > 1 ? 's' : ''} identified)`}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Failure Type Breakdown */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Failure Type Breakdown</h3>
        <div className="space-y-2">
          {failureTypes.map(({ type, count, pct }) => (
            <div key={type} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: FAILURE_COLORS[type] || '#3b82f6' }}
              />
              <span className="text-sm text-slate-300 w-48">{type}</span>
              <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: FAILURE_COLORS[type] || '#3b82f6',
                  }}
                />
              </div>
              <span className="text-sm text-slate-400 w-20 text-right font-mono">
                {count} ({pct}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Cards Grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 mb-1">Variable Risk Assessment</h3>
        <p className="text-xs text-slate-500 mb-3">📖 Each card compares the mean and median values between normal operation (green) and failure cases (red). Cards with a red background are identified risk factors. "Critical Zones" show the exact value ranges where failure rates spike.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {risks.map((risk) => {
            const variable = VARIABLES.find((v) => v.key === risk.key);
            return <RiskCard key={risk.key} variable={variable} risk={risk} />;
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-slate-800 rounded-xl p-5 border border-amber-800/30">
        <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
          <span>💡</span> Recommendations
        </h3>
        <ul className="text-sm text-slate-300 space-y-2 list-disc list-inside ml-2">
          {highRiskVars.map((r) => (
            <li key={r.key}>
              <strong>Monitor {r.label}:</strong>{' '}
              {r.criticalZones.length > 0
                ? `Avoid operating in the range ${r.criticalZones
                    .map((z) => `${z.start.toFixed(1)}–${z.end.toFixed(1)} ${r.unit}`)
                    .join(', ')} where failure rates spike to ${r.criticalZones
                    .map((z) => `${(z.failureRate * 100).toFixed(1)}%`)
                    .join('–')}.`
                : `Failure cases show ${Math.abs(r.diffPercent).toFixed(1)}% ${r.diff > 0 ? 'higher' : 'lower'} values than normal. Consider tighter process control.`}
            </li>
          ))}
          <li>
            <strong>Focus on Heat Dissipation:</strong> As the most common failure mode, ensure
            cooling systems are properly maintained and temperature differentials stay within
            acceptable bounds.
          </li>
          <li>
            <strong>Tool Wear Monitoring:</strong> Implement predictive maintenance schedules
            based on tool wear thresholds identified in the critical zones above.
          </li>
        </ul>
      </div>
    </div>
  );
}
