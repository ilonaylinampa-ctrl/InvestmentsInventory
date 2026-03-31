import type { OptimizationSuggestion } from '../types/investment';
import { AlertTriangle, Info, CheckCircle, Lightbulb } from 'lucide-react';

interface OptimizationPanelProps {
  suggestions: OptimizationSuggestion[];
}

const PRIORITY_META = {
  high: { color: 'border-red-300 bg-red-50', badge: 'bg-red-100 text-red-700', icon: AlertTriangle, iconColor: 'text-red-500' },
  medium: { color: 'border-yellow-300 bg-yellow-50', badge: 'bg-yellow-100 text-yellow-700', icon: Info, iconColor: 'text-yellow-500' },
  low: { color: 'border-blue-200 bg-blue-50', badge: 'bg-blue-100 text-blue-700', icon: Lightbulb, iconColor: 'text-blue-500' },
};

const CATEGORY_LABELS = {
  diversification: 'Diversification',
  risk: 'Risk Management',
  allocation: 'Allocation',
  rebalancing: 'Rebalancing',
};

export function OptimizationPanel({ suggestions }: OptimizationPanelProps) {
  if (suggestions.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Optimization Suggestions</h2>
        <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-green-200 bg-green-50 p-12 text-center">
          <CheckCircle size={40} className="text-green-500" />
          <p className="text-lg font-semibold text-green-700">Your portfolio looks well-optimized!</p>
          <p className="text-sm text-green-600">No major issues detected. Keep monitoring and rebalancing periodically.</p>
        </div>
      </div>
    );
  }

  const high = suggestions.filter((s) => s.priority === 'high');
  const medium = suggestions.filter((s) => s.priority === 'medium');
  const low = suggestions.filter((s) => s.priority === 'low');
  const ordered = [...high, ...medium, ...low];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Optimization Suggestions</h2>
        <div className="flex gap-2 text-xs">
          {high.length > 0 && (
            <span className="rounded-full bg-red-100 px-2.5 py-1 font-semibold text-red-700">
              {high.length} High
            </span>
          )}
          {medium.length > 0 && (
            <span className="rounded-full bg-yellow-100 px-2.5 py-1 font-semibold text-yellow-700">
              {medium.length} Medium
            </span>
          )}
          {low.length > 0 && (
            <span className="rounded-full bg-blue-100 px-2.5 py-1 font-semibold text-blue-700">
              {low.length} Low
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {ordered.map((s) => {
          const meta = PRIORITY_META[s.priority];
          const Icon = meta.icon;
          return (
            <div key={s.id} className={`rounded-xl border-2 p-4 ${meta.color}`}>
              <div className="flex items-start gap-3">
                <Icon size={20} className={`mt-0.5 shrink-0 ${meta.iconColor}`} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-gray-800">{s.title}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${meta.badge}`}>
                      {s.priority.charAt(0).toUpperCase() + s.priority.slice(1)} Priority
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                      {CATEGORY_LABELS[s.category]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{s.description}</p>
                  {s.action && (
                    <p className="mt-2 text-xs font-semibold text-gray-700">
                      💡 Action: {s.action}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl bg-gray-50 p-3 text-xs text-gray-500">
        ⚠️ These suggestions are generated algorithmically for educational purposes only and do not constitute financial advice. Always consult a qualified financial advisor before making investment decisions.
      </div>
    </div>
  );
}
