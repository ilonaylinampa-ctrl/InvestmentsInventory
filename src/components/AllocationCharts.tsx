import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { PortfolioMetrics } from '../types/investment';
import { ASSET_TYPE_LABELS, SECTOR_LABELS } from '../types/investment';
import type { AssetType } from '../types/investment';

const PALETTE = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#6b7280',
  '#14b8a6', '#a855f7',
];

interface AllocationChartsProps {
  metrics: PortfolioMetrics;
}

export function AllocationCharts({ metrics }: AllocationChartsProps) {
  const assetData = Object.entries(metrics.allocationByAssetType)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: ASSET_TYPE_LABELS[key as AssetType] ?? key,
      value: parseFloat(value.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);

  const sectorData = Object.entries(metrics.allocationBySector)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: SECTOR_LABELS[key as keyof typeof SECTOR_LABELS] ?? key,
      value: parseFloat(value.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);

  if (assetData.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
        No data to display yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Asset Allocation</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Asset type pie */}
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-3 font-semibold text-gray-700">By Asset Type</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={assetData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {assetData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${Number(v).toFixed(2)}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Sector bar chart */}
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-3 font-semibold text-gray-700">By Sector</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={sectorData} layout="vertical" margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
              <Tooltip formatter={(v) => `${Number(v).toFixed(2)}%`} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {sectorData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Target allocation guide */}
      <div className="rounded-xl bg-blue-50 p-4">
        <h3 className="mb-2 font-semibold text-blue-800">📊 Recommended Allocation Guidelines</h3>
        <div className="grid grid-cols-2 gap-2 text-sm text-blue-700 sm:grid-cols-4">
          <span>• Stocks / ETFs: 40–70%</span>
          <span>• Bonds: 10–30%</span>
          <span>• Alternatives / Crypto: &lt; 10–15%</span>
          <span>• Cash: 5–10%</span>
        </div>
      </div>
    </div>
  );
}
