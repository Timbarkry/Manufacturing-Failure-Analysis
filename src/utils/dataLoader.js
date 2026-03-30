export async function loadData(url) {
  const response = await fetch(url);
  const text = await response.text();
  const lines = text.trim().split('\n');
  // Skip header row
  return lines.slice(1).map((line) => {
    const cols = line.split(';');
    return {
      udi: parseInt(cols[0], 10),
      productId: cols[1],
      type: cols[2],
      airTemp: parseFloat(cols[3].replace(',', '.')),
      processTemp: parseFloat(cols[4].replace(',', '.')),
      rotationalSpeed: parseFloat(cols[5].replace(',', '.')),
      torque: parseFloat(cols[6].replace(',', '.')),
      toolWear: parseFloat(cols[7].replace(',', '.')),
      target: parseInt(cols[8], 10),
      failureType: cols[9],
    };
  });
}

export const VARIABLES = [
  { key: 'airTemp', label: 'Air Temperature', unit: 'K' },
  { key: 'processTemp', label: 'Process Temperature', unit: 'K' },
  { key: 'rotationalSpeed', label: 'Rotational Speed', unit: 'rpm' },
  { key: 'torque', label: 'Torque', unit: 'Nm' },
  { key: 'toolWear', label: 'Tool Wear', unit: 'min' },
];

export const COLORS = {
  noFailure: '#10b981',
  failure: '#ef4444',
  primary: '#3b82f6',
  warning: '#f59e0b',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
  pink: '#ec4899',
  orange: '#f97316',
};

export const FAILURE_COLORS = {
  'Heat Dissipation Failure': '#ef4444',
  'Power Failure': '#f59e0b',
  'Overstrain Failure': '#8b5cf6',
  'Tool Wear Failure': '#06b6d4',
  'Random Failures': '#ec4899',
};

export const PLOT_LAYOUT = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(15,23,42,0.5)',
  font: { color: '#e2e8f0', family: 'Segoe UI, system-ui, sans-serif', size: 12 },
  margin: { t: 40, r: 20, b: 50, l: 60 },
  xaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
  yaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
  legend: { bgcolor: 'rgba(0,0,0,0)', font: { color: '#e2e8f0' } },
};

export const PLOT_CONFIG = {
  responsive: true,
  displaylogo: false,
  modeBarButtonsToRemove: ['lasso2d', 'select2d'],
};
