export interface TokenInfo {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  coingeckoId: string;
}

export interface TokenBalance {
  token: TokenInfo;
  rawBalance: string;
  formattedBalance: string;
  fiatValue: number | null;
  price: number | null;
}

export interface VesuPosition {
  poolName: string;
  asset: {
    address: string;
    symbol: string;
    name: string;
    decimals: number;
    vTokenAddress: string;
    vTokenSymbol: string;
    vTokenDecimals: number;
  };
  vTokenBalance: string;
  underlyingBalance: string;
  formattedBalance: string;
  fiatValue: number | null;
  price: number | null;
}

export interface StatementData {
  accountAddress: string;
  accountLabel: string;
  date: string;
  blockNumber: number;
  blockTimestamp: number;
  currency: string;
  balances: TokenBalance[];
  vesuPositions: VesuPosition[];
  totalFiatValue: number;
  generatedAt: string;
}
