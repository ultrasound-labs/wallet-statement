import { getBalanceAtBlock, convertToAssets } from './starknetProvider.js';

export interface VesuPool {
  id: string;
  name: string;
  isVerified: boolean;
  assets: VesuPoolAsset[];
}

export interface VesuPoolAsset {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  vTokenAddress: string;
  vTokenSymbol: string;
  vTokenDecimals: number;
}

export interface VesuPosition {
  poolName: string;
  asset: VesuPoolAsset;
  vTokenBalance: string;
  underlyingBalance: string;
}

let cachedPools: VesuPool[] | null = null;
let cacheTime = 0;
const CACHE_TTL = 10 * 60 * 1000; // 10 min

export async function getVesuV2Pools(): Promise<VesuPool[]> {
  if (cachedPools && Date.now() - cacheTime < CACHE_TTL) {
    return cachedPools;
  }

  const res = await fetch('https://api.vesu.xyz/pools');
  if (!res.ok) throw new Error('Failed to fetch Vesu pools');
  const data = await res.json();

  const pools: VesuPool[] = [];
  for (const p of data.data) {
    if (p.protocolVersion !== 'v2' || p.isDeprecated) continue;

    const assets: VesuPoolAsset[] = [];
    for (const a of p.assets || []) {
      const vt = a.vToken;
      if (!vt?.address) continue;
      assets.push({
        address: a.address,
        symbol: a.symbol,
        name: a.name,
        decimals: a.decimals,
        vTokenAddress: vt.address,
        vTokenSymbol: vt.symbol,
        vTokenDecimals: vt.decimals,
      });
    }

    pools.push({
      id: p.id,
      name: p.name,
      isVerified: p.isVerified,
      assets,
    });
  }

  cachedPools = pools;
  cacheTime = Date.now();
  return pools;
}

export async function getVesuPositions(
  accountAddress: string,
  blockNumber: number,
): Promise<VesuPosition[]> {
  const pools = await getVesuV2Pools();
  const positions: VesuPosition[] = [];

  // Collect all vToken queries
  const queries: { poolName: string; asset: VesuPoolAsset }[] = [];
  for (const pool of pools) {
    for (const asset of pool.assets) {
      queries.push({ poolName: pool.name, asset });
    }
  }

  // Query all vToken balances in parallel
  const results = await Promise.all(
    queries.map(async (q) => {
      try {
        const balance = await getBalanceAtBlock(
          q.asset.vTokenAddress,
          accountAddress,
          blockNumber,
        );
        return { ...q, balance };
      } catch {
        return { ...q, balance: 0n };
      }
    }),
  );

  const nonZero = results.filter((r) => r.balance > 0n);

  // Convert vToken balances to underlying asset amounts in parallel
  const converted = await Promise.all(
    nonZero.map(async (r) => {
      try {
        const underlying = await convertToAssets(
          r.asset.vTokenAddress,
          r.balance,
          blockNumber,
        );
        console.log(`  ${r.asset.symbol} (${r.poolName}): vToken=${r.balance} → underlying=${underlying}`);
        return { ...r, underlying };
      } catch (err: any) {
        console.warn(`  ${r.asset.symbol} convert_to_assets failed: ${err.message?.substring(0, 100)}, using 1:1 fallback`);
        return { ...r, underlying: r.balance };
      }
    }),
  );

  for (const r of converted) {
    positions.push({
      poolName: r.poolName,
      asset: r.asset,
      vTokenBalance: r.balance.toString(),
      underlyingBalance: r.underlying.toString(),
    });
  }

  return positions;
}
