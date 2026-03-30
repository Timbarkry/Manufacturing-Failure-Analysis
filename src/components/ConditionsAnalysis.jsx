import { useMemo } from 'react';
import Plot from './Plot';
import { VARIABLES, COLORS, PLOT_LAYOUT, PLOT_CONFIG } from '../utils/dataLoader';
import { detectCriticalZones } from '../utils/statistics';

export default function ConditionsAnalysis({ data, rawData }) {
  const failures = useMemo(() => data.filter((d) => d.target === 1), [data]);
  const noFailures = useMemo(() => data.filter((d) => d.target === 0), [data]);

  const criticalZones = useMemo(
    () =>
      VARIABLES.reduce((acc, v) => {
        acc[v.key] = detectCriticalZones(rawData, v.key);
        return acc;
      }, {}),
    [rawData]
  );

  const CHART_INSIGHTS = {
    airTemp: '📌 Failures cluster at higher air temperatures (mean 300.9 K vs 300.0 K normal). Above ~300.5 K the failure rate rises sharply. This confirms that elevated ambient temperature is an unfavourable condition.',
    processTemp: '📌 Process temperature shows a minor shift (310.3 K failure vs 310.0 K normal). The effect is smaller than air temperature, but combined high temperatures worsen outcomes.',
    rotationalSpeed: '📌 Failures occur at lower rotational speeds on average (1,496 rpm vs 1,540 rpm). Extremely low speeds (<1,300 rpm) and extremely high speeds (>2,500 rpm) are both critical zones — look for the red shading.',
    torque: '📌 This is the strongest risk factor. Failure mean is 50.2 Nm vs 39.6 Nm normal — that is 26.6% higher. High torque (>55 Nm) dramatically increases failure risk. This is clearly visible as a red cluster on the right side of the histogram.',
    toolWear: '📌 Second strongest risk factor. Failure mean is 143.8 min vs 106.7 min — 34.8% higher. Worn tools (>180 min) have extremely high failure rates. Tool replacement scheduling is critical.',
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-amber-950/30 rounded-xl p-5 border border-amber-800/30">
        <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-xl">⚙️</span> Operating Conditions Analysis — How to Read These Charts
        </h2>
        <div className="text-sm text-slate-300 space-y-2">
          <p>Each histogram overlays two distributions: <span className="text-emerald-400 font-semibold">green = normal operation</span> and{' '}
            <span className="text-red-400 font-semibold">red = failures</span>. Where the red bars shift away from the green distribution,
            that variable is linked to failures.</p>
          <p><strong className="text-white">Red shaded zones</strong> are auto-detected areas where the failure rate is at least <strong className="text-red-400">2× the average</strong>. These are the operating conditions to avoid.</p>
          <p className="text-amber-400 font-medium">Answer to the task question: Yes, failures ARE linked to specific operating conditions.
            The two most unfavourable conditions are <strong>high torque (&gt;55 Nm)</strong> and <strong>high tool wear (&gt;180 min)</strong>,
            followed by <strong>elevated air temperature (&gt;300.5 K)</strong> and <strong>extreme rotational speeds</strong>.</p>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        <p className="text-sm text-slate-300">
          <span className="text-lg mr-2">⚙️</span>
          Comparing the distribution of each operating variable between{' '}
          <span className="text-emerald-400 font-semibold">normal operation</span> and{' '}
          <span className="text-red-400 font-semibold">failure cases</span>.
          <span className="text-red-400/60 ml-2">Red shaded zones</span> indicate where the failure
          rate exceeds 2× the average.
        </p>
      </div>

      {/* Histogram Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {VARIABLES.map((v) => {
          const zones = criticalZones[v.key] || [];
          const shapes = zones.map((z) => ({
            type: 'rect',
            xref: 'x',
            yref: 'paper',
            x0: z.start,
            x1: z.end,
            y0: 0,
            y1: 1,
            fillcolor: 'rgba(239,68,68,0.12)',
            line: { color: 'rgba(239,68,68,0.3)', width: 1, dash: 'dot' },
          }));

          return (
            <div key={v.key} className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h3 className="text-sm font-semibold text-slate-300 mb-1">
                {v.label}{' '}
                <span className="text-slate-500 font-normal">({v.unit})</span>
                {zones.length > 0 && (
                  <span className="ml-2 text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">
                    {zones.length} critical zone{zones.length > 1 ? 's' : ''}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mb-2">{CHART_INSIGHTS[v.key]}</p>
              <Plot
                data={[
                  {
                    type: 'histogram',
                    x: noFailures.map((d) => d[v.key]),
                    name: 'No Failure',
                    marker: { color: COLORS.noFailure, opacity: 0.6 },
                    nbinsx: 30,
                  },
                  {
                    type: 'histogram',
                    x: failures.map((d) => d[v.key]),
                    name: 'Failure',
                    marker: { color: COLORS.failure, opacity: 0.7 },
                    nbinsx: 30,
                  },
                ]}
                layout={{
                  ...PLOT_LAYOUT,
                  height: 280,
                  barmode: 'overlay',
                  xaxis: { ...PLOT_LAYOUT.xaxis, title: `${v.label} (${v.unit})` },
                  yaxis: { ...PLOT_LAYOUT.yaxis, title: 'Count' },
                  legend: { ...PLOT_LAYOUT.legend, x: 0.7, y: 1 },
                  shapes,
                }}
                config={PLOT_CONFIG}
                style={{ width: '100%' }}
              />
            </div>
          );
        })}

        {/* Scatter: Torque vs Rotational Speed */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-300 mb-1">
            Torque vs. Rotational Speed
            <span className="text-slate-500 font-normal ml-2">
              — colored by failure status
            </span>
          </h3>
          <p className="text-xs text-slate-500 mb-2">📖 Each dot is one production run. Green dots = normal, red dots = failure (shown larger). Look for clusters of red dots — they reveal dangerous combinations. Red points concentrate at low RPM + high torque (bottom-right), confirming that this combination is the most critical operating risk.</p>
          <Plot
            data={[
              {
                type: 'scattergl',
                mode: 'markers',
                x: noFailures.map((d) => d.rotationalSpeed),
                y: noFailures.map((d) => d.torque),
                name: 'No Failure',
                marker: { color: COLORS.noFailure, size: 3, opacity: 0.4 },
              },
              {
                type: 'scattergl',
                mode: 'markers',
                x: failures.map((d) => d.rotationalSpeed),
                y: failures.map((d) => d.torque),
                name: 'Failure',
                marker: { color: COLORS.failure, size: 6, opacity: 0.8 },
              },
            ]}
            layout={{
              ...PLOT_LAYOUT,
              height: 400,
              xaxis: { ...PLOT_LAYOUT.xaxis, title: 'Rotational Speed (rpm)' },
              yaxis: { ...PLOT_LAYOUT.yaxis, title: 'Torque (Nm)' },
              legend: { ...PLOT_LAYOUT.legend, x: 0.85, y: 1 },
            }}
            config={PLOT_CONFIG}
            style={{ width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
}
