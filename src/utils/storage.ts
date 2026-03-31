import type { Investment } from '../types/investment';

const STORAGE_KEY = 'investments_inventory';

export const SAMPLE_INVESTMENTS: Investment[] = [
  {
    id: '1',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    assetType: 'stock',
    sector: 'technology',
    shares: 15,
    purchasePrice: 150.0,
    currentPrice: 185.5,
    purchaseDate: '2022-01-15',
    currency: 'USD',
    notes: 'Core tech holding',
  },
  {
    id: '2',
    ticker: 'MSFT',
    name: 'Microsoft Corp.',
    assetType: 'stock',
    sector: 'technology',
    shares: 10,
    purchasePrice: 280.0,
    currentPrice: 415.0,
    purchaseDate: '2021-06-10',
    currency: 'USD',
  },
  {
    id: '3',
    ticker: 'VTI',
    name: 'Vanguard Total Stock Market ETF',
    assetType: 'etf',
    sector: 'technology',
    shares: 20,
    purchasePrice: 200.0,
    currentPrice: 240.0,
    purchaseDate: '2020-03-15',
    currency: 'USD',
    notes: 'Broad market exposure',
  },
  {
    id: '4',
    ticker: 'BND',
    name: 'Vanguard Total Bond Market ETF',
    assetType: 'bond',
    sector: 'fixed_income',
    shares: 30,
    purchasePrice: 78.0,
    currentPrice: 72.5,
    purchaseDate: '2021-09-01',
    currency: 'USD',
    notes: 'Fixed income hedge',
  },
  {
    id: '5',
    ticker: 'JNJ',
    name: 'Johnson & Johnson',
    assetType: 'stock',
    sector: 'healthcare',
    shares: 8,
    purchasePrice: 160.0,
    currentPrice: 155.0,
    purchaseDate: '2022-05-20',
    currency: 'USD',
  },
  {
    id: '6',
    ticker: 'BTC',
    name: 'Bitcoin',
    assetType: 'crypto',
    sector: 'alternative',
    shares: 0.15,
    purchasePrice: 35000,
    currentPrice: 68000,
    purchaseDate: '2023-01-10',
    currency: 'USD',
    notes: 'Speculative allocation',
  },
  {
    id: '7',
    ticker: 'VNQ',
    name: 'Vanguard Real Estate ETF',
    assetType: 'etf',
    sector: 'real_estate',
    shares: 12,
    purchasePrice: 90.0,
    currentPrice: 84.0,
    purchaseDate: '2022-11-05',
    currency: 'USD',
  },
  {
    id: '8',
    ticker: 'XOM',
    name: 'ExxonMobil Corp.',
    assetType: 'stock',
    sector: 'energy',
    shares: 10,
    purchasePrice: 80.0,
    currentPrice: 110.0,
    purchaseDate: '2021-12-01',
    currency: 'USD',
  },
];

export function loadInvestments(): Investment[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as Investment[];
    }
  } catch {
    // ignore parse errors
  }
  // Seed with sample data on first load
  saveInvestments(SAMPLE_INVESTMENTS);
  return SAMPLE_INVESTMENTS;
}

export function saveInvestments(investments: Investment[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investments));
}
