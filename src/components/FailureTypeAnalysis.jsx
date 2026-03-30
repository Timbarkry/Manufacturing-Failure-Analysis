import { useMemo } from 'react';
import Plot from './Plot';
import { VARIABLES, FAILURE_COLORS, PLOT_LAYOUT, PLOT_CONFIG } from '../utils/dataLoader';

export default function FailureTypeAnalysis({ data }) {
  const failureTypes = useMemo(() => {
    const types = [...new Set(data.filter((d) => d.target === 1).map((d) => d.failureType))];
    return types.sort();
  }, [data]);

  const failures = useMemo(() => data.filter((d) => d.target === 1), [data]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-red-950/30 rounded-xl p-5 border border-red-800/30">
        <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-xl">⚠️</span> Failure Type Deep Dive — How to Read Box Plots
        </h2>
        <div className="text-sm text-slate-300 space-y-2">
          <p>Each <strong className="text-white">box plot</strong> shows the distribution of a variable for one failure type:</p>
          <ul className="list-disc list-inside ml-2 text-slate-400 space-y-1">
            <li><strong className="text-white">Middle line</strong> = Median (50th percentile) — the "typical" value</li>
            <li><strong className="text-white">Box edges</strong> = 25th and 75th percentile — where 50% of all values fall</li>
            <li><strong className="text-white">Whiskers</strong> = extend to 1.5× the box height; dots beyond are outliers</li>
            <li><strong className="text-white">Narrow box</strong> = failures happen in a tight, specific range</li>
            <li><strong className="text-white">Wide box</strong> = failures spread across many values</li>
          </ul>
          <p className="text-amber-400 font-medium mt-2">Key findings per failure type:</p>
          <ul className="list-disc list-inside ml-2 text-slate-400 space-y-1">
            <li><strong className="text-red-400">Heat Dissipation:</strong> High air temp (mean 302.6 K), low RPM (mean 1,338), high torque (mean 52.8 Nm)</li>
            <li><strong className="text-amber-400">Power Failure:</strong> Extreme RPM values (mean 1,764 — highest of all types), very wide range (1,200–2,886)</li>
            <li><strong className="text-purple-400">Overstrain:</strong> Very high torque (mean 56.9 Nm — highest!) + very high tool wear (mean 208 min)</li>
            <li><strong className="text-cyan-400">Tool Wear:</strong> Extreme tool wear (mean 217 min, all above 198 min) — these are worn-out tools</li>
          </ul>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        <p className="text-sm text-slate-300">
          <span className="text-lg mr-2">⚠️</span>
          Box plots show at which operating conditions each failure type occurs. Compare the
          median and spread to identify the specific conditions driving each type of failure.
        </p>
      </div>

      {/* One box-plot per variable */}
      {VARIABLES.map((v) => (
        <div key={v.key} className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-1">
            {v.label}{' '}
            <span className="text-slate-500 font-normal">({v.unit}) by Failure Type</span>
          </h3>
          <Plot
            data={failureTypes.map((ft) => {
              const ftData = failures.filter((d) => d.failureType === ft);
              return {
                type: 'box',
                y: ftData.map((d) => d[v.key]),
                name: ft.replace(' Failure', ''),
                marker: { color: FAILURE_COLORS[ft] || '#3b82f6' },
                boxpoints: 'outliers',
                jitter: 0.3,
              };
            })}
            layout={{
              ...PLOT_LAYOUT,
              height: 350,
              yaxis: { ...PLOT_LAYOUT.yaxis, title: `${v.label} (${v.unit})` },
              showlegend: true,
              legend: { ...PLOT_LAYOUT.legend, orientation: 'h', y: -0.2 },
              margin: { ...PLOT_LAYOUT.margin, b: 80 },
            }}
            config={PLOT_CONFIG}
            style={{ width: '100%' }}
          />
        </div>
      ))}

      {/* Comparison: Failure vs No Failure medians */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-1">
          Failure vs. Normal Operation — Side by Side
        </h3>
        <p className="text-xs text-slate-500 mb-2">📖 The green box shows torque during normal operation. Compare it to each failure type. Overstrain and Heat Dissipation boxes sit much higher than the green reference — confirming that excessive torque is a primary driver of these failures.</p>
        <Plot
          data={[
            {
              type: 'box',
              y: data.filter((d) => d.target === 0).map((d) => d.torque),
              name: 'No Failure',
              marker: { color: '#10b981' },
            },
            ...failureTypes.map((ft) => ({
              type: 'box',
              y: failures.filter((d) => d.failureType === ft).map((d) => d.torque),
              name: ft.replace(' Failure', ''),
              marker: { color: FAILURE_COLORS[ft] || '#3b82f6' },
            })),
          ]}
          layout={{
            ...PLOT_LAYOUT,
            height: 400,
            yaxis: { ...PLOT_LAYOUT.yaxis, title: 'Torque (Nm)' },
            title: { text: 'Torque Distribution: Normal vs. Each Failure Type', font: { color: '#e2e8f0', size: 14 } },
            showlegend: false,
          }}
          config={PLOT_CONFIG}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
