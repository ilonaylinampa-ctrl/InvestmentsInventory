import type { Investment } from '../types/investment';
import { ASSET_TYPE_LABELS, SECTOR_LABELS } from '../types/investment';
import { formatCurrency, formatPercent } from '../utils/portfolio';
import { Pencil, Trash2, TrendingUp, TrendingDown } from 'lucide-react';

interface InvestmentTableProps {
  investments: Investment[];
  onEdit: (investment: Investment) => void;
  onDelete: (id: string) => void;
}

export function InvestmentTable({ investments, onEdit, onDelete }: InvestmentTableProps) {
  if (investments.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
        <p className="text-lg font-medium">No investments yet</p>
        <p className="mt-1 text-sm">Click "Add Investment" to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {[
              'Ticker',
              'Name',
              'Type',
              'Sector',
              'Shares',
              'Cost Price',
              'Current Price',
              'Value',
              'Gain / Loss',
              '',
            ].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {investments.map((inv) => {
            const cost = inv.shares * inv.purchasePrice;
            const value = inv.shares * inv.currentPrice;
            const gl = value - cost;
            const glPct = cost > 0 ? (gl / cost) * 100 : 0;
            const isPositive = gl >= 0;

            return (
              <tr key={inv.id} className="transition-colors hover:bg-gray-50">
                <td className="px-4 py-3 font-bold text-blue-700">{inv.ticker}</td>
                <td className="max-w-[160px] truncate px-4 py-3 text-gray-800">{inv.name}</td>
                <td className="px-4 py-3 text-gray-600">{ASSET_TYPE_LABELS[inv.assetType]}</td>
                <td className="px-4 py-3 text-gray-600">{SECTOR_LABELS[inv.sector]}</td>
                <td className="px-4 py-3 text-gray-800">{inv.shares}</td>
                <td className="px-4 py-3 text-gray-800">{formatCurrency(inv.purchasePrice)}</td>
                <td className="px-4 py-3 text-gray-800">{formatCurrency(inv.currentPrice)}</td>
                <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(value)}</td>
                <td className={`px-4 py-3 font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  <span className="flex items-center gap-1">
                    {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {formatCurrency(gl)} ({formatPercent(glPct)})
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(inv)}
                      className="rounded p-1 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(inv.id)}
                      className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
