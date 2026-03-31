import type { PortfolioMetrics } from '../types/investment';
import { MetricCard } from './MetricCard';
import { formatCurrency, formatPercent } from '../utils/portfolio';
import { DollarSign, TrendingUp, TrendingDown, ShieldCheck, BarChart3, Zap } from 'lucide-react';

interface DashboardProps {
  metrics: PortfolioMetrics;
  investmentCount: number;
}

export function Dashboard({ metrics, investmentCount }: DashboardProps) {
  const gainIsPositive = metrics.totalGainLoss >= 0;

  const riskColor =
    metrics.riskScore <= 3
      ? 'green'
      : metrics.riskScore <= 6
        ? 'yellow'
        : metrics.riskScore <= 8
          ? 'red'
          : 'red';

  const riskLabel =
    metrics.riskScore <= 3
      ? 'Low'
      : metrics.riskScore <= 5
        ? 'Medium'
        : metrics.riskScore <= 7
          ? 'High'
          : 'Very High';

  const diversificationColor =
    metrics.diversificationScore >= 70
      ? 'green'
      : metrics.diversificationScore >= 45
        ? 'yellow'
        : 'red';

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800">Portfolio Overview</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard
          title="Total Value"
          value={formatCurrency(metrics.totalValue)}
          subtitle={`${investmentCount} position${investmentCount !== 1 ? 's' : ''}`}
          color="blue"
          icon={<DollarSign size={18} />}
        />
        <MetricCard
          title="Total Cost"
          value={formatCurrency(metrics.totalCost)}
          subtitle="Invested capital"
          color="gray"
        />
        <MetricCard
          title="Total Gain / Loss"
          value={formatCurrency(metrics.totalGainLoss)}
          subtitle={formatPercent(metrics.totalGainLossPercent)}
          trend={gainIsPositive ? 'up' : 'down'}
          color={gainIsPositive ? 'green' : 'red'}
          icon={gainIsPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
        />
        <MetricCard
          title="Risk Score"
          value={`${metrics.riskScore.toFixed(1)} / 10`}
          subtitle={riskLabel}
          color={riskColor as 'green' | 'yellow' | 'red'}
          icon={<ShieldCheck size={18} />}
        />
        <MetricCard
          title="Diversification"
          value={`${metrics.diversificationScore.toFixed(0)} / 100`}
          subtitle="Higher is better"
          color={diversificationColor as 'green' | 'yellow' | 'red'}
          icon={<BarChart3 size={18} />}
        />
        <MetricCard
          title="Sharpe Proxy"
          value={metrics.sharpeRatio.toFixed(2)}
          subtitle="Return / risk ratio"
          trend={metrics.sharpeRatio >= 0 ? 'up' : 'down'}
          color={metrics.sharpeRatio >= 1 ? 'green' : metrics.sharpeRatio >= 0 ? 'yellow' : 'red'}
          icon={<Zap size={18} />}
        />
      </div>

      {/* Risk bar */}
      <div className="rounded-xl bg-gray-50 p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-gray-700">Portfolio Risk Level</span>
          <span className="font-bold text-gray-800">{riskLabel} ({metrics.riskScore.toFixed(1)}/10)</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-3 rounded-full transition-all ${
              metrics.riskScore <= 3
                ? 'bg-green-500'
                : metrics.riskScore <= 6
                  ? 'bg-yellow-400'
                  : 'bg-red-500'
            }`}
            style={{ width: `${(metrics.riskScore / 10) * 100}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-xs text-gray-400">
          <span>Conservative</span>
          <span>Aggressive</span>
        </div>
      </div>
    </div>
  );
}
