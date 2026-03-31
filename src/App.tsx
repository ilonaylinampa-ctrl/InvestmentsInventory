import { useState } from 'react';
import { usePortfolio } from './hooks/usePortfolio';
import { Dashboard } from './components/Dashboard';
import { InvestmentTable } from './components/InvestmentTable';
import { InvestmentForm } from './components/InvestmentForm';
import { AllocationCharts } from './components/AllocationCharts';
import { RiskAnalysis } from './components/RiskAnalysis';
import { OptimizationPanel } from './components/OptimizationPanel';
import type { Investment } from './types/investment';
import { PlusCircle, BarChart2, PieChart, ShieldAlert, Sparkles, LayoutDashboard } from 'lucide-react';

type Tab = 'dashboard' | 'holdings' | 'allocation' | 'risk' | 'optimize';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { id: 'holdings', label: 'Holdings', icon: <BarChart2 size={16} /> },
  { id: 'allocation', label: 'Allocation', icon: <PieChart size={16} /> },
  { id: 'risk', label: 'Risk', icon: <ShieldAlert size={16} /> },
  { id: 'optimize', label: 'Optimize', icon: <Sparkles size={16} /> },
];

export default function App() {
  const { investments, metrics, suggestions, addInvestment, updateInvestment, deleteInvestment } =
    usePortfolio();

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);

  function handleEdit(inv: Investment) {
    setEditingInvestment(inv);
    setShowForm(true);
  }

  function handleSave(inv: Investment) {
    if (editingInvestment) {
      updateInvestment(inv);
    } else {
      addInvestment(inv);
    }
    setShowForm(false);
    setEditingInvestment(null);
  }

  function handleCloseForm() {
    setShowForm(false);
    setEditingInvestment(null);
  }

  function handleDelete(id: string) {
    if (window.confirm('Remove this investment from your portfolio?')) {
      deleteInvestment(id);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-lg">
              Σ
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Investments Inventory</h1>
              <p className="text-xs text-gray-500">Portfolio analysis & optimization</p>
            </div>
          </div>
          <button
            onClick={() => { setEditingInvestment(null); setShowForm(true); }}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors"
          >
            <PlusCircle size={16} />
            Add Investment
          </button>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto pb-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.id === 'optimize' && suggestions.filter((s) => s.priority === 'high').length > 0 && (
                  <span className="ml-1 rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white">
                    {suggestions.filter((s) => s.priority === 'high').length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'dashboard' && (
          <Dashboard metrics={metrics} investmentCount={investments.length} />
        )}
        {activeTab === 'holdings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Holdings</h2>
              <span className="text-sm text-gray-500">{investments.length} position{investments.length !== 1 ? 's' : ''}</span>
            </div>
            <InvestmentTable
              investments={investments}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        )}
        {activeTab === 'allocation' && <AllocationCharts metrics={metrics} />}
        {activeTab === 'risk' && <RiskAnalysis metrics={metrics} investments={investments} />}
        {activeTab === 'optimize' && <OptimizationPanel suggestions={suggestions} />}
      </main>

      {/* Form modal */}
      {showForm && (
        <InvestmentForm
          key={editingInvestment?.id ?? 'new'}
          initial={editingInvestment}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
