import type { PortfolioMetrics, Investment } from '../types/investment';
import { ASSET_TYPE_LABELS } from '../types/investment';
import { formatCurrency, formatPercent } from '../utils/portfolio';
import { RISK_WEIGHTS } from '../types/investment';
import type { AssetType } from '../types/investment';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface RiskAnalysisProps {
  metrics: PortfolioMetrics;
  investments: Investment[];
}

export function RiskAnalysis({ metrics, investments }: RiskAnalysisProps) {
  const riskLabel =
    metrics.riskScore <= 3
      ? 'Conservative'
      : metrics.riskScore <= 5
        ? 'Moderate'
        : metrics.riskScore <= 7
          ? 'Aggressive'
          : 'Very Aggressive';

  const radarData = [
    {
      subject: 'Diversification',
      value: Math.round(metrics.diversificationScore),
      fullMark: 100,
    },
    {
      subject: 'Low Risk',
      value: Math.round((1 - metrics.riskScore / 10) * 100),
      fullMark: 100,
    },
    {
      subject: 'Return',
      value: Math.max(0, Math.min(100, Math.round(metrics.totalGainLossPercent + 50))),
      fullMark: 100,
    },
    {
      subject: 'Positions',
      value: Math.min(100, Math.round((investments.length / 20) * 100)),
      fullMark: 100,
    },
    {
      subject: 'Sharpe',
      value: Math.max(0, Math.min(100, Math.round((metrics.sharpeRatio + 5) * 10))),
      fullMark: 100,
    },
  ];

  // Per-position risk contribution
  const positionRisks = investments
    .map((inv) => {
      const value = inv.shares * inv.currentPrice;
      const weight = metrics.totalValue > 0 ? value / metrics.totalValue : 0;
      const riskContribution = weight * RISK_WEIGHTS[inv.assetType];
      return { ticker: inv.ticker, name: inv.name, assetType: inv.assetType, value, weight, riskContribution };
    })
    .sort((a, b) => b.riskContribution - a.riskContribution);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Risk Analysis</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Radar chart */}
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-1 font-semibold text-gray-700">Portfolio Health Radar</h3>
          <p className="mb-3 text-xs text-gray-400">Higher values are better for each dimension.</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
              <Radar
                name="Portfolio"
                dataKey="value"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.35}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Risk summary */}
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
            <h3 className="mb-3 font-semibold text-gray-700">Risk Profile</h3>
            <div className="space-y-2 text-sm">
              <Row label="Risk Score" value={`${metrics.riskScore.toFixed(2)} / 10`} />
              <Row label="Risk Profile" value={riskLabel} />
              <Row label="Diversification Score" value={`${metrics.diversificationScore.toFixed(0)} / 100`} />
              <Row
                label="Total Return"
                value={`${formatCurrency(metrics.totalGainLoss)} (${formatPercent(metrics.totalGainLossPercent)})`}
                color={metrics.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}
              />
              <Row
                label="Sharpe Proxy"
                value={metrics.sharpeRatio.toFixed(3)}
                color={metrics.sharpeRatio >= 0 ? 'text-green-600' : 'text-red-600'}
              />
            </div>
          </div>

          {/* Asset-type risk legend */}
          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
            <h3 className="mb-3 font-semibold text-gray-700">Asset Type Risk Levels</h3>
            <div className="space-y-1">
              {(Object.entries(RISK_WEIGHTS) as [AssetType, number][])
                .sort(([, a], [, b]) => a - b)
                .map(([assetType, weight]) => (
                  <div key={assetType} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{ASSET_TYPE_LABELS[assetType]}</span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 overflow-hidden rounded-full bg-gray-200" style={{ width: 80 }}>
                        <div
                          className={`h-1.5 rounded-full ${weight <= 3 ? 'bg-green-400' : weight <= 6 ? 'bg-yellow-400' : 'bg-red-500'}`}
                          style={{ width: `${(weight / 10) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-semibold text-gray-700">{weight}/10</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Per-position risk table */}
      <div className="rounded-xl bg-white shadow-sm ring-1 ring-gray-100 overflow-hidden">
        <div className="border-b p-4">
          <h3 className="font-semibold text-gray-700">Risk Contribution by Position</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Ticker', 'Asset Type', 'Value', 'Weight', 'Risk Weight', 'Contribution'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {positionRisks.map((pos) => (
                <tr key={pos.ticker} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-bold text-blue-700">{pos.ticker}</td>
                  <td className="px-4 py-2 text-gray-600">{ASSET_TYPE_LABELS[pos.assetType]}</td>
                  <td className="px-4 py-2 text-gray-800">{formatCurrency(pos.value)}</td>
                  <td className="px-4 py-2 text-gray-800">{(pos.weight * 100).toFixed(1)}%</td>
                  <td className="px-4 py-2 text-gray-800">{RISK_WEIGHTS[pos.assetType]}/10</td>
                  <td className="px-4 py-2 font-semibold text-gray-900">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-1.5 rounded-full ${pos.riskContribution > 1.5 ? 'bg-red-500' : pos.riskContribution > 0.7 ? 'bg-yellow-400' : 'bg-green-400'}`}
                          style={{ width: `${Math.min((pos.riskContribution / metrics.riskScore) * 100, 100)}%` }}
                        />
                      </div>
                      {pos.riskContribution.toFixed(3)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  color = 'text-gray-800',
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 pb-1">
      <span className="text-gray-500">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  );
}
