import type { TokenInfo } from './types';

export async function fetchTokens(): Promise<TokenInfo[]> {
  const res = await fetch('/api/tokens');
  const data = await res.json();
  return data.tokens;
}

export async function fetchBlockByDate(
  date: string,
): Promise<{ blockNumber: number; timestamp: number }> {
  const res = await fetch('/api/block-by-date', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to resolve block');
  }
  return res.json();
}

export async function fetchBlockInfo(
  blockNumber: number,
): Promise<{ blockNumber: number; timestamp: number }> {
  const res = await fetch('/api/block-info', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blockNumber }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to get block info');
  }
  return res.json();
}

export async function fetchBalances(
  accountAddress: string,
  blockNumber: number,
  tokenAddresses: string[],
): Promise<Record<string, string>> {
  const res = await fetch('/api/balances', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountAddress, blockNumber, tokenAddresses }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to fetch balances');
  }
  const data = await res.json();
  return data.balances;
}

export async function fetchPrices(
  date: string,
  currency: string,
  coingeckoIds: string[],
): Promise<Record<string, number>> {
  const res = await fetch('/api/prices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, currency, coingeckoIds }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to fetch prices');
  }
  const data = await res.json();
  return data.prices;
}

export async function fetchVesuPositions(
  accountAddress: string,
  blockNumber: number,
): Promise<
  {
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
  }[]
> {
  const res = await fetch('/api/vesu/positions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountAddress, blockNumber }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to fetch Vesu positions');
  }
  const data = await res.json();
  return data.positions;
}
