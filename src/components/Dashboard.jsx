import { useMemo } from 'react';
import Plot from './Plot';
import { COLORS, FAILURE_COLORS, PLOT_LAYOUT, PLOT_CONFIG } from '../utils/dataLoader';

function KPICard({ title, value, subtitle, color }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <p className="text-sm text-slate-400 mb-1">{title}</p>
      <p className={`text-3xl font-bold ${color || 'text-white'}`}>{value}</p>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function Dashboard({ data, rawData }) {
  const stats = useMemo(() => {
    const failures = data.filter((d) => d.target === 1);
    const failureRate = ((failures.length / data.length) * 100).toFixed(2);

    const typeCounts = {};
    failures.forEach((d) => {
      typeCounts[d.failureType] = (typeCounts[d.failureType] || 0) + 1;
    });

    const topFailure = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];

    // Failure rate by product type
    const productTypes = ['L', 'M', 'H'];
    const byType = productTypes.map((t) => {
      const typeData = data.filter((d) => d.type === t);
      const typeFail = typeData.filter((d) => d.target === 1);
      return {
        type: t,
        total: typeData.length,
        failures: typeFail.length,
        rate: typeData.length > 0 ? ((typeFail.length / typeData.length) * 100).toFixed(2) : 0,
      };
    });

    return { total: data.length, failures: failures.length, failureRate, topFailure, typeCounts, byType };
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-blue-950/40 rounded-xl p-5 border border-blue-800/30">
        <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-xl">📊</span> Overview – How to Read This Page
        </h2>
        <p className="text-sm text-slate-300 mb-2">
          This dashboard gives you the big picture of the manufacturing data. The <strong className="text-white">KPI cards</strong> at the top
          summarize the key numbers. Below, the charts break down failures by type and product quality.
        </p>
        <div className="text-sm text-slate-400 space-y-1">
          <p>📌 <strong className="text-amber-400">Key Finding:</strong> The overall failure rate is ~3.39% (339 of 10,000 records).
            Low-quality products (L) have the highest failure rate at <strong className="text-red-400">3.92%</strong>,
            nearly double that of high-quality products (H) at <strong className="text-emerald-400">2.09%</strong>.</p>
          <p>📌 <strong className="text-amber-400">Most common failure:</strong> Heat Dissipation (33%) — this means cooling problems
            are the #1 cause of machine breakdowns.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Records"
          value={stats.total.toLocaleString()}
          subtitle={`of ${rawData.length.toLocaleString()} total`}
          color="text-blue-400"
        />
        <KPICard
          title="Failure Rate"
          value={`${stats.failureRate}%`}
          subtitle={`${stats.failures} failures`}
          color="text-red-400"
        />
        <KPICard
          title="Total Failures"
          value={stats.failures.toLocaleString()}
          subtitle={`across ${Object.keys(stats.typeCounts).length} types`}
          color="text-amber-400"
        />
        <KPICard
          title="Most Common Failure"
          value={stats.topFailure ? stats.topFailure[0].replace(' Failure', '') : 'N/A'}
          subtitle={stats.topFailure ? `${stats.topFailure[1]} occurrences` : ''}
          color="text-purple-400"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Failure Type Pie Chart */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-1">Failure Type Distribution</h3>
          <p className="text-xs text-slate-500 mb-2">📖 The donut chart shows which failure types occur most. Larger segments = more frequent failures. Hover over a segment for the exact count and percentage.</p>
          <Plot
            data={[
              {
                type: 'pie',
                labels: Object.keys(stats.typeCounts),
                values: Object.values(stats.typeCounts),
                marker: {
                  colors: Object.keys(stats.typeCounts).map(
                    (k) => FAILURE_COLORS[k] || COLORS.primary
                  ),
                },
                textinfo: 'label+percent',
                textfont: { color: '#fff', size: 11 },
                hole: 0.4,
              },
            ]}
            layout={{
              ...PLOT_LAYOUT,
              height: 350,
              showlegend: false,
              margin: { t: 10, r: 10, b: 10, l: 10 },
            }}
            config={PLOT_CONFIG}
            style={{ width: '100%' }}
          />
        </div>

        {/* Failure Rate by Product Type */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-1">Failure Rate by Product Quality</h3>
          <p className="text-xs text-slate-500 mb-2">📖 Each bar shows the failure rate (%) for a product quality level. Taller bar = higher failure rate. L (Low) products fail most often → product quality is linked to failure risk.</p>
          <Plot
            data={[
              {
                type: 'bar',
                x: stats.byType.map((t) => `${t.type} (n=${t.total})`),
                y: stats.byType.map((t) => parseFloat(t.rate)),
                marker: {
                  color: ['#3b82f6', '#f59e0b', '#ef4444'],
                  line: { color: '#1e293b', width: 2 },
                },
                text: stats.byType.map((t) => `${t.rate}%`),
                textposition: 'outside',
                textfont: { color: '#e2e8f0', size: 14 },
                hovertemplate: '%{x}<br>Failure Rate: %{y:.2f}%<br>Failures: %{customdata}<extra></extra>',
                customdata: stats.byType.map((t) => t.failures),
              },
            ]}
            layout={{
              ...PLOT_LAYOUT,
              height: 350,
              yaxis: { ...PLOT_LAYOUT.yaxis, title: 'Failure Rate (%)', range: [0, Math.max(...stats.byType.map((t) => parseFloat(t.rate))) * 1.4] },
              xaxis: { ...PLOT_LAYOUT.xaxis, title: 'Product Quality Type' },
              showlegend: false,
            }}
            config={PLOT_CONFIG}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {/* Failure count by type - bar chart */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-1">Failure Count by Type</h3>
        <p className="text-xs text-slate-500 mb-2">📖 Absolute number of failures per type. Heat Dissipation leads with 112 cases, followed by Power Failure (95) and Overstrain (78). These three types account for 84% of all breakdowns.</p>
        <Plot
          data={[
            {
              type: 'bar',
              x: Object.keys(stats.typeCounts),
              y: Object.values(stats.typeCounts),
              marker: {
                color: Object.keys(stats.typeCounts).map(
                  (k) => FAILURE_COLORS[k] || COLORS.primary
                ),
                line: { color: '#1e293b', width: 2 },
              },
              text: Object.values(stats.typeCounts),
              textposition: 'outside',
              textfont: { color: '#e2e8f0' },
              hovertemplate: '%{x}<br>Count: %{y}<extra></extra>',
            },
          ]}
          layout={{
            ...PLOT_LAYOUT,
            height: 300,
            xaxis: { ...PLOT_LAYOUT.xaxis, title: '' },
            yaxis: { ...PLOT_LAYOUT.yaxis, title: 'Count' },
            showlegend: false,
          }}
          config={PLOT_CONFIG}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
