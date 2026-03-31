import { useState, useCallback } from 'react';
import type { Investment } from '../types/investment';
import { loadInvestments, saveInvestments } from '../utils/storage';
import { calculatePortfolioMetrics, generateOptimizationSuggestions } from '../utils/portfolio';
import type { PortfolioMetrics, OptimizationSuggestion } from '../types/investment';

export function usePortfolio() {
  const [investments, setInvestments] = useState<Investment[]>(() => loadInvestments());

  const metrics: PortfolioMetrics = calculatePortfolioMetrics(investments);
  const suggestions: OptimizationSuggestion[] = generateOptimizationSuggestions(
    investments,
    metrics,
  );

  const addInvestment = useCallback((investment: Investment) => {
    setInvestments((prev) => {
      const updated = [...prev, investment];
      saveInvestments(updated);
      return updated;
    });
  }, []);

  const updateInvestment = useCallback((updated: Investment) => {
    setInvestments((prev) => {
      const next = prev.map((inv) => (inv.id === updated.id ? updated : inv));
      saveInvestments(next);
      return next;
    });
  }, []);

  const deleteInvestment = useCallback((id: string) => {
    setInvestments((prev) => {
      const next = prev.filter((inv) => inv.id !== id);
      saveInvestments(next);
      return next;
    });
  }, []);

  return { investments, metrics, suggestions, addInvestment, updateInvestment, deleteInvestment };
}
