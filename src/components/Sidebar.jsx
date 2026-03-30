import { VARIABLES } from '../utils/dataLoader';

const PRODUCT_TYPES = [
  { value: 'L', label: 'Low (L)', color: 'bg-blue-500' },
  { value: 'M', label: 'Medium (M)', color: 'bg-yellow-500' },
  { value: 'H', label: 'High (H)', color: 'bg-red-500' },
];

export default function Sidebar({ productTypes, setProductTypes, ranges, setRanges, defaultRanges, onReset }) {
  const toggleType = (type) => {
    setProductTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const updateRange = (key, idx, value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return;
    setRanges((prev) => {
      const newRange = [...prev[key]];
      newRange[idx] = num;
      return { ...prev, [key]: newRange };
    });
  };

  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 p-4 overflow-y-auto shrink-0 flex flex-col gap-5">
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Filters
        </h2>
      </div>

      {/* Product Type */}
      <div>
        <h3 className="text-sm font-medium text-slate-300 mb-2">Product Type</h3>
        <div className="flex flex-col gap-1.5">
          {PRODUCT_TYPES.map((pt) => (
            <label
              key={pt.value}
              className="flex items-center gap-2 cursor-pointer text-sm text-slate-300 hover:text-white"
            >
              <input
                type="checkbox"
                checked={productTypes.includes(pt.value)}
                onChange={() => toggleType(pt.value)}
                className="rounded border-slate-600 text-blue-500 focus:ring-blue-500 focus:ring-offset-0 bg-slate-700"
              />
              <span className={`w-2 h-2 rounded-full ${pt.color}`} />
              {pt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Variable Ranges */}
      {VARIABLES.map((v) => {
        const range = ranges[v.key] || [0, 0];
        const def = defaultRanges[v.key] || [0, 0];
        return (
          <div key={v.key}>
            <h3 className="text-sm font-medium text-slate-300 mb-1.5">
              {v.label} <span className="text-slate-500 text-xs">({v.unit})</span>
            </h3>
            <div className="flex gap-2 items-center">
              <div className="flex-1">
                <label className="text-[10px] text-slate-500 uppercase">Min</label>
                <input
                  type="number"
                  step="any"
                  value={range[0]}
                  min={def[0]}
                  max={def[1]}
                  onChange={(e) => updateRange(v.key, 0, e.target.value)}
                />
              </div>
              <span className="text-slate-600 mt-4">–</span>
              <div className="flex-1">
                <label className="text-[10px] text-slate-500 uppercase">Max</label>
                <input
                  type="number"
                  step="any"
                  value={range[1]}
                  min={def[0]}
                  max={def[1]}
                  onChange={(e) => updateRange(v.key, 1, e.target.value)}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Reset Button */}
      <button
        onClick={onReset}
        className="mt-auto bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm py-2 px-4 rounded transition-colors"
      >
        Reset All Filters
      </button>
    </aside>
  );
}
