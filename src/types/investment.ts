export type AssetType = 'stock' | 'etf' | 'bond' | 'crypto' | 'real_estate' | 'commodity' | 'cash';
export type RiskLevel = 'low' | 'medium' | 'high' | 'very_high';
export type Sector =
  | 'technology'
  | 'healthcare'
  | 'finance'
  | 'energy'
  | 'consumer'
  | 'industrials'
  | 'materials'
  | 'utilities'
  | 'real_estate'
  | 'communications'
  | 'fixed_income'
  | 'alternative';

export interface Investment {
  id: string;
  ticker: string;
  name: string;
  assetType: AssetType;
  sector: Sector;
  shares: number;
  purchasePrice: number;
  currentPrice: number;
  purchaseDate: string;
  currency: string;
  notes?: string;
}

export interface PortfolioMetrics {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  diversificationScore: number;
  riskScore: number;
  sharpeRatio: number;
  allocationByAssetType: Record<AssetType, number>;
  allocationBySector: Record<string, number>;
}

export interface OptimizationSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'diversification' | 'risk' | 'allocation' | 'rebalancing';
  title: string;
  description: string;
  action?: string;
}

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  stock: 'Stocks',
  etf: 'ETFs',
  bond: 'Bonds',
  crypto: 'Crypto',
  real_estate: 'Real Estate',
  commodity: 'Commodities',
  cash: 'Cash',
};

export const SECTOR_LABELS: Record<Sector, string> = {
  technology: 'Technology',
  healthcare: 'Healthcare',
  finance: 'Finance',
  energy: 'Energy',
  consumer: 'Consumer',
  industrials: 'Industrials',
  materials: 'Materials',
  utilities: 'Utilities',
  real_estate: 'Real Estate',
  communications: 'Communications',
  fixed_income: 'Fixed Income',
  alternative: 'Alternative',
};

export const RISK_WEIGHTS: Record<AssetType, number> = {
  cash: 1,
  bond: 2,
  etf: 4,
  real_estate: 5,
  stock: 6,
  commodity: 7,
  crypto: 10,
};
