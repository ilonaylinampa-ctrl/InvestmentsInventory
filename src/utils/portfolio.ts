import type {
  Investment,
  PortfolioMetrics,
  OptimizationSuggestion,
  AssetType,
} from '../types/investment';
import { RISK_WEIGHTS } from '../types/investment';

export function calculatePortfolioMetrics(investments: Investment[]): PortfolioMetrics {
  const totalValue = investments.reduce((sum, inv) => sum + inv.shares * inv.currentPrice, 0);
  const totalCost = investments.reduce((sum, inv) => sum + inv.shares * inv.purchasePrice, 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  // Allocation by asset type (percentage of total value)
  const allocationByAssetType = {} as Record<AssetType, number>;
  for (const inv of investments) {
    const value = inv.shares * inv.currentPrice;
    allocationByAssetType[inv.assetType] = (allocationByAssetType[inv.assetType] || 0) + value;
  }
  if (totalValue > 0) {
    for (const key of Object.keys(allocationByAssetType) as AssetType[]) {
      allocationByAssetType[key] = (allocationByAssetType[key] / totalValue) * 100;
    }
  }

  // Allocation by sector
  const allocationBySector: Record<string, number> = {};
  for (const inv of investments) {
    const value = inv.shares * inv.currentPrice;
    allocationBySector[inv.sector] = (allocationBySector[inv.sector] || 0) + value;
  }
  if (totalValue > 0) {
    for (const key of Object.keys(allocationBySector)) {
      allocationBySector[key] = (allocationBySector[key] / totalValue) * 100;
    }
  }

  // Risk score (1-10) based on weighted average of asset type risk
  const riskScore =
    investments.length > 0 && totalValue > 0
      ? investments.reduce((sum, inv) => {
          const weight = (inv.shares * inv.currentPrice) / totalValue;
          return sum + RISK_WEIGHTS[inv.assetType] * weight;
        }, 0)
      : 0;

  // Diversification score (0-100) based on number of distinct sectors and asset types
  const uniqueSectors = new Set(investments.map((i) => i.sector)).size;
  const uniqueAssetTypes = new Set(investments.map((i) => i.assetType)).size;
  const totalPositions = investments.length;

  const sectorScore = Math.min(uniqueSectors / 6, 1) * 40;
  const assetScore = Math.min(uniqueAssetTypes / 4, 1) * 30;
  const positionScore = Math.min(totalPositions / 15, 1) * 30;

  // Penalize concentration: if one position > 30% of portfolio, reduce score
  const maxConcentration =
    totalValue > 0
      ? Math.max(...investments.map((inv) => (inv.shares * inv.currentPrice) / totalValue))
      : 0;
  const concentrationPenalty = maxConcentration > 0.3 ? (maxConcentration - 0.3) * 50 : 0;

  const diversificationScore = Math.max(
    0,
    Math.min(100, sectorScore + assetScore + positionScore - concentrationPenalty),
  );

  // Simplified Sharpe ratio proxy: gain% / riskScore (higher is better)
  const sharpeRatio = riskScore > 0 ? totalGainLossPercent / riskScore : 0;

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    totalGainLossPercent,
    diversificationScore,
    riskScore,
    sharpeRatio,
    allocationByAssetType,
    allocationBySector,
  };
}

export function generateOptimizationSuggestions(
  investments: Investment[],
  metrics: PortfolioMetrics,
): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];

  if (investments.length === 0) return suggestions;

  const { totalValue } = metrics;

  // Check for over-concentration in a single position
  for (const inv of investments) {
    const pct = totalValue > 0 ? (inv.shares * inv.currentPrice) / totalValue : 0;
    if (pct > 0.25) {
      suggestions.push({
        id: `concentration-${inv.id}`,
        priority: pct > 0.4 ? 'high' : 'medium',
        category: 'diversification',
        title: `${inv.ticker} is over-concentrated`,
        description: `${inv.name} represents ${(pct * 100).toFixed(1)}% of your portfolio. Consider reducing this position to below 25% to manage concentration risk.`,
        action: `Trim ${inv.ticker} position`,
      });
    }
  }

  // Check for crypto over-allocation
  const cryptoAlloc = metrics.allocationByAssetType['crypto'] || 0;
  if (cryptoAlloc > 15) {
    suggestions.push({
      id: 'crypto-overweight',
      priority: cryptoAlloc > 30 ? 'high' : 'medium',
      category: 'risk',
      title: 'High crypto allocation',
      description: `Crypto assets make up ${cryptoAlloc.toFixed(1)}% of your portfolio. Most financial advisors recommend keeping crypto below 10-15% due to high volatility.`,
      action: 'Reduce crypto exposure',
    });
  }

  // Check diversification score
  if (metrics.diversificationScore < 40) {
    suggestions.push({
      id: 'low-diversification',
      priority: 'high',
      category: 'diversification',
      title: 'Portfolio lacks diversification',
      description: `Your diversification score is ${metrics.diversificationScore.toFixed(0)}/100. Consider adding investments across more sectors and asset classes to reduce unsystematic risk.`,
      action: 'Add investments in under-represented sectors',
    });
  } else if (metrics.diversificationScore < 65) {
    suggestions.push({
      id: 'moderate-diversification',
      priority: 'medium',
      category: 'diversification',
      title: 'Moderate diversification',
      description: `Your diversification score is ${metrics.diversificationScore.toFixed(0)}/100. There is room to improve by adding exposure to more asset classes such as bonds or real assets.`,
      action: 'Explore bonds or REITs',
    });
  }

  // Check for no bonds / fixed income
  const bondAlloc =
    (metrics.allocationByAssetType['bond'] || 0) +
    (metrics.allocationBySector['fixed_income'] || 0);
  if (bondAlloc < 5 && metrics.riskScore > 5) {
    suggestions.push({
      id: 'no-bonds',
      priority: 'medium',
      category: 'risk',
      title: 'No fixed income allocation',
      description:
        'Adding bonds or fixed-income ETFs can reduce portfolio volatility and provide a buffer during equity market downturns.',
      action: 'Consider adding bond ETFs (e.g., AGG, BND)',
    });
  }

  // Check for missing sectors
  const sectors = new Set(investments.map((i) => i.sector));
  const missingSectors: string[] = [];
  if (!sectors.has('healthcare')) missingSectors.push('Healthcare');
  if (!sectors.has('utilities')) missingSectors.push('Utilities');
  if (!sectors.has('consumer')) missingSectors.push('Consumer Staples');
  if (missingSectors.length >= 2) {
    suggestions.push({
      id: 'missing-defensive-sectors',
      priority: 'low',
      category: 'allocation',
      title: 'Missing defensive sectors',
      description: `You have no exposure to: ${missingSectors.join(', ')}. These sectors tend to be more resilient during economic downturns.`,
      action: `Research ETFs for ${missingSectors[0]} and ${missingSectors[1] ?? ''}`,
    });
  }

  // High risk score recommendation
  if (metrics.riskScore > 7) {
    suggestions.push({
      id: 'high-risk',
      priority: 'high',
      category: 'risk',
      title: 'Portfolio risk is elevated',
      description: `Your risk score is ${metrics.riskScore.toFixed(1)}/10. Consider adding lower-risk assets like bonds, dividend stocks, or cash equivalents to balance your portfolio.`,
      action: 'Rebalance toward lower-risk assets',
    });
  }

  // Rebalancing check: any sector > 40%
  for (const [sector, pct] of Object.entries(metrics.allocationBySector)) {
    if (pct > 40) {
      suggestions.push({
        id: `overweight-sector-${sector}`,
        priority: 'medium',
        category: 'rebalancing',
        title: `${sector.charAt(0).toUpperCase() + sector.slice(1)} sector is overweight`,
        description: `${pct.toFixed(1)}% of your portfolio is in the ${sector} sector. Consider rebalancing to reduce sector-specific risk.`,
        action: `Rebalance away from ${sector}`,
      });
    }
  }

  return suggestions;
}

export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}
