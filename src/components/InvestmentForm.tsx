import { useState } from 'react';
import type { Investment, AssetType, Sector } from '../types/investment';
import { ASSET_TYPE_LABELS, SECTOR_LABELS } from '../types/investment';
import { X } from 'lucide-react';

const ASSET_TYPES = Object.keys(ASSET_TYPE_LABELS) as AssetType[];
const SECTORS = Object.keys(SECTOR_LABELS) as Sector[];

interface InvestmentFormProps {
  initial?: Investment | null;
  onSave: (investment: Investment) => void;
  onClose: () => void;
}

const emptyForm = (): Omit<Investment, 'id'> => ({
  ticker: '',
  name: '',
  assetType: 'stock',
  sector: 'technology',
  shares: 0,
  purchasePrice: 0,
  currentPrice: 0,
  purchaseDate: new Date().toISOString().slice(0, 10),
  currency: 'USD',
  notes: '',
});

export function InvestmentForm({ initial, onSave, onClose }: InvestmentFormProps) {
  const [form, setForm] = useState<Omit<Investment, 'id'>>(initial ?? emptyForm());
  const [errors, setErrors] = useState<Partial<Record<keyof Investment, string>>>({});

  function validate(): boolean {
    const e: Partial<Record<keyof Investment, string>> = {};
    if (!form.ticker.trim()) e.ticker = 'Ticker is required';
    if (!form.name.trim()) e.name = 'Name is required';
    if (form.shares <= 0) e.shares = 'Shares must be > 0';
    if (form.purchasePrice <= 0) e.purchasePrice = 'Purchase price must be > 0';
    if (form.currentPrice <= 0) e.currentPrice = 'Current price must be > 0';
    if (!form.purchaseDate) e.purchaseDate = 'Purchase date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      id: initial?.id ?? crypto.randomUUID(),
      ticker: form.ticker.toUpperCase().trim(),
    });
  }

  function field(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="text-lg font-bold text-gray-800">
            {initial ? 'Edit Investment' : 'Add Investment'}
          </h2>
          <button onClick={onClose} className="rounded-full p-1 text-gray-400 hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Ticker Symbol *" error={errors.ticker}>
              <input
                className={inputCls(!!errors.ticker)}
                placeholder="AAPL"
                value={form.ticker}
                onChange={(e) => field('ticker', e.target.value)}
              />
            </FormField>
            <FormField label="Name *" error={errors.name}>
              <input
                className={inputCls(!!errors.name)}
                placeholder="Apple Inc."
                value={form.name}
                onChange={(e) => field('name', e.target.value)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Asset Type">
              <select
                className={inputCls(false)}
                value={form.assetType}
                onChange={(e) => field('assetType', e.target.value)}
              >
                {ASSET_TYPES.map((t) => (
                  <option key={t} value={t}>{ASSET_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Sector">
              <select
                className={inputCls(false)}
                value={form.sector}
                onChange={(e) => field('sector', e.target.value)}
              >
                {SECTORS.map((s) => (
                  <option key={s} value={s}>{SECTOR_LABELS[s]}</option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Shares *" error={errors.shares}>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls(!!errors.shares)}
                value={form.shares || ''}
                onChange={(e) => setForm((f) => ({ ...f, shares: parseFloat(e.target.value) || 0 }))}
              />
            </FormField>
            <FormField label="Purchase Price *" error={errors.purchasePrice}>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls(!!errors.purchasePrice)}
                value={form.purchasePrice || ''}
                onChange={(e) => setForm((f) => ({ ...f, purchasePrice: parseFloat(e.target.value) || 0 }))}
              />
            </FormField>
            <FormField label="Current Price *" error={errors.currentPrice}>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls(!!errors.currentPrice)}
                value={form.currentPrice || ''}
                onChange={(e) => setForm((f) => ({ ...f, currentPrice: parseFloat(e.target.value) || 0 }))}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Purchase Date *" error={errors.purchaseDate}>
              <input
                type="date"
                className={inputCls(!!errors.purchaseDate)}
                value={form.purchaseDate}
                onChange={(e) => field('purchaseDate', e.target.value)}
              />
            </FormField>
            <FormField label="Currency">
              <input
                className={inputCls(false)}
                value={form.currency}
                onChange={(e) => field('currency', e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Notes">
            <textarea
              className={`${inputCls(false)} resize-none`}
              rows={2}
              value={form.notes}
              onChange={(e) => field('notes', e.target.value)}
              placeholder="Optional notes..."
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {initial ? 'Save Changes' : 'Add Investment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-600">{label}</label>
      {children}
      {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
    hasError ? 'border-red-400' : 'border-gray-300'
  }`;
}
