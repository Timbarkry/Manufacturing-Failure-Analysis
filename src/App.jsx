import { useState, useEffect, useMemo } from 'react';
import { loadData, VARIABLES } from './utils/dataLoader';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ConditionsAnalysis from './components/ConditionsAnalysis';
import CorrelationAnalysis from './components/CorrelationAnalysis';
import FailureTypeAnalysis from './components/FailureTypeAnalysis';
import Summary from './components/Summary';

const TABS = [
  { id: 'dashboard', label: 'Overview', icon: '📊' },
  { id: 'conditions', label: 'Operating Conditions', icon: '⚙️' },
  { id: 'correlation', label: 'Correlation', icon: '🔗' },
  { id: 'failures', label: 'Failure Types', icon: '⚠️' },
  { id: 'summary', label: 'Risk Summary', icon: '📋' },
];

function getInitialRanges(data) {
  const ranges = {};
  for (const v of VARIABLES) {
    const vals = data.map((d) => d[v.key]);
    ranges[v.key] = [Math.min(...vals), Math.max(...vals)];
  }
  return ranges;
}

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [productTypes, setProductTypes] = useState(['L', 'M', 'H']);
  const [ranges, setRanges] = useState({});
  const [defaultRanges, setDefaultRanges] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData('/data/manufacturing.csv').then((data) => {
      setRawData(data);
      const r = getInitialRanges(data);
      setRanges(r);
      setDefaultRanges(r);
      setLoading(false);
    });
  }, []);

  const filteredData = useMemo(() => {
    if (!rawData.length) return [];
    return rawData.filter((d) => {
      if (!productTypes.includes(d.type)) return false;
      for (const v of VARIABLES) {
        const [min, max] = ranges[v.key] || [0, Infinity];
        if (d[v.key] < min || d[v.key] > max) return false;
      }
      return true;
    });
  }, [rawData, productTypes, ranges]);

  const handleResetFilters = () => {
    setProductTypes(['L', 'M', 'H']);
    setRanges(defaultRanges);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-300 text-lg">Loading manufacturing data...</p>
        </div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard data={filteredData} rawData={rawData} />;
      case 'conditions':
        return <ConditionsAnalysis data={filteredData} rawData={rawData} />;
      case 'correlation':
        return <CorrelationAnalysis data={filteredData} />;
      case 'failures':
        return <FailureTypeAnalysis data={filteredData} />;
      case 'summary':
        return <Summary data={filteredData} rawData={rawData} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Bar */}
      <header className="bg-slate-900 border-b border-slate-700 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏭</span>
          <h1 className="text-xl font-bold text-white">Manufacturing Failure Analysis</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="bg-slate-800 px-3 py-1 rounded-full">
            {filteredData.length.toLocaleString()} / {rawData.length.toLocaleString()} records
          </span>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-slate-800 border-b border-slate-700 px-6 flex gap-1 shrink-0 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'text-white border-b-2 border-blue-500 bg-slate-700/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/30'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          productTypes={productTypes}
          setProductTypes={setProductTypes}
          ranges={ranges}
          setRanges={setRanges}
          defaultRanges={defaultRanges}
          onReset={handleResetFilters}
        />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-900">{renderTab()}</main>
      </div>
    </div>
  );
}
