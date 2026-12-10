export type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  change24h: number | null;
  change7d: number;
  marketCap: number;
  volume24h: number;
  rank: number;
  sparkline: number[];
};

export type FiatCode = "usd" | "eur" | "sek";

export type MarketResponse = {
  coins: Coin[];
  currency: string;
  updatedAt: string;
  stale: boolean;
};

export type ConvertResponse = {
  sourceCode: string;
  targetCode: string;
  sourceName: string;
  targetName: string;
  amount: number;
  result: number;
  rate: number;
  updatedAt: string;
  stale: boolean;
};

export type PricePoint = {
  t: number;
  price: number;
};

export type HistoryStats = {
  high: number;
  low: number;
  first: number;
  last: number;
  changePct: number;
};

export type HistoryResponse = {
  coinId: string;
  symbol: string;
  name: string;
  days: number;
  currency: string;
  points: PricePoint[];
  stats: HistoryStats;
  updatedAt: string;
};