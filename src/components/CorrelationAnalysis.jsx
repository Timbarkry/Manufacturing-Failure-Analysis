import { useMemo } from 'react';
import Plot from './Plot';
import { VARIABLES, COLORS, PLOT_LAYOUT, PLOT_CONFIG } from '../utils/dataLoader';
import { correlationMatrix } from '../utils/statistics';

export default function CorrelationAnalysis({ data }) {
  const corrKeys = [...VARIABLES.map((v) => v.key), 'target'];
  const corrLabels = [...VARIABLES.map((v) => v.label), 'Machine Failure'];

  const matrix = useMemo(() => correlationMatrix(data, corrKeys), [data]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-purple-950/30 rounded-xl p-5 border border-purple-800/30">
        <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-xl">🔗</span> Correlation Analysis — How to Read This Page
        </h2>
        <div className="text-sm text-slate-300 space-y-2">
          <p>The heatmap shows <strong className="text-white">Pearson correlation coefficients</strong> between all variables.
            Values range from <span className="text-blue-400">-1 (strong negative)</span> through
            0 (no relation) to <span className="text-red-400">+1 (strong positive)</span>.</p>
          <p>📌 <strong className="text-amber-400">Focus on the "Machine Failure" row/column</strong> — this shows which variables
            are most linked to breakdowns:</p>
          <ul className="list-disc list-inside ml-2 text-slate-400 space-y-1">
            <li><strong className="text-white">Torque ↔ Failure:</strong> Positive correlation — higher torque = more failures</li>
            <li><strong className="text-white">Rotational Speed ↔ Torque:</strong> Negative correlation (~-0.88) — as RPM increases, torque decreases naturally</li>
            <li><strong className="text-white">Air Temp ↔ Process Temp:</strong> Strong positive (~+0.88) — they move together</li>
          </ul>
          <p className="text-xs text-slate-500">Note: With 10,000 data points, even small correlations (0.05) can be statistically significant, but focus on values &gt;0.1 for practical relevance.</p>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        <p className="text-sm text-slate-300">
          <span className="text-lg mr-2">🔗</span>
          Pearson correlation between all numeric variables and the failure target.
          Strong positive/negative correlations indicate which variables are most linked to
          machine failures.
        </p>
      </div>

      {/* Correlation Heatmap */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-1">Correlation Heatmap</h3>
        <p className="text-xs text-slate-500 mb-2">📖 Red cells = positive correlation (both rise together). Blue cells = negative correlation (one rises, other falls). Darker = weaker. The diagonal is always 1.0 (variable with itself). Look at the bottom row for failure correlations.</p>
        <Plot
          data={[
            {
              type: 'heatmap',
              z: matrix,
              x: corrLabels,
              y: corrLabels,
              colorscale: [
                [0, '#3b82f6'],
                [0.5, '#1e293b'],
                [1, '#ef4444'],
              ],
              zmin: -1,
              zmax: 1,
              text: matrix.map((row) => row.map((v) => v.toFixed(3))),
              texttemplate: '%{text}',
              textfont: { size: 11, color: '#e2e8f0' },
              hovertemplate: '%{x} vs %{y}<br>r = %{z:.3f}<extra></extra>',
              colorbar: {
                title: { text: 'Correlation', font: { color: '#e2e8f0' } },
                tickfont: { color: '#e2e8f0' },
              },
            },
          ]}
          layout={{
            ...PLOT_LAYOUT,
            height: 500,
            xaxis: { ...PLOT_LAYOUT.xaxis, tickangle: -30, side: 'bottom' },
            yaxis: { ...PLOT_LAYOUT.yaxis, autorange: 'reversed' },
            margin: { t: 20, r: 80, b: 120, l: 140 },
          }}
          config={PLOT_CONFIG}
          style={{ width: '100%' }}
        />
      </div>

      {/* Key Scatter Plots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Air Temp vs Process Temp */}
        <ScatterCard
          data={data}
          xKey="airTemp"
          yKey="processTemp"
          xLabel="Air Temperature (K)"
          yLabel="Process Temperature (K)"
          title="Air Temp vs Process Temp"
        />
        {/* Torque vs Tool Wear */}
        <ScatterCard
          data={data}
          xKey="torque"
          yKey="toolWear"
          xLabel="Torque (Nm)"
          yLabel="Tool Wear (min)"
          title="Torque vs Tool Wear"
        />
      </div>
    </div>
  );
}

function ScatterCard({ data, xKey, yKey, xLabel, yLabel, title }) {
  const failures = data.filter((d) => d.target === 1);
  const noFailures = data.filter((d) => d.target === 0);

  const scatterInsights = {
    'Air Temp vs Process Temp': '📍 These two temperatures move together (r≈0.88). Failures (red) cluster at the top-right corner, meaning high values in both temperatures increase risk.',
    'Torque vs Tool Wear': '📍 Failures concentrate at high torque AND high tool wear (top-right). This is the most dangerous combination — a worn tool under heavy load is very likely to fail.',
  };

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
      <h3 className="text-sm font-semibold text-slate-300 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 mb-2">{scatterInsights[title] || '📖 Green dots = normal, red dots = failure. Look for red clusters to identify risky variable combinations.'}</p>
      <Plot
        data={[
          {
            type: 'scattergl',
            mode: 'markers',
            x: noFailures.map((d) => d[xKey]),
            y: noFailures.map((d) => d[yKey]),
            name: 'No Failure',
            marker: { color: COLORS.noFailure, size: 3, opacity: 0.3 },
          },
          {
            type: 'scattergl',
            mode: 'markers',
            x: failures.map((d) => d[xKey]),
            y: failures.map((d) => d[yKey]),
            name: 'Failure',
            marker: { color: COLORS.failure, size: 6, opacity: 0.8 },
          },
        ]}
        layout={{
          ...PLOT_LAYOUT,
          height: 320,
          xaxis: { ...PLOT_LAYOUT.xaxis, title: xLabel },
          yaxis: { ...PLOT_LAYOUT.yaxis, title: yLabel },
          legend: { ...PLOT_LAYOUT.legend, x: 0.75, y: 1 },
        }}
        config={PLOT_CONFIG}
        style={{ width: '100%' }}
      />
    </div>
  );
}
