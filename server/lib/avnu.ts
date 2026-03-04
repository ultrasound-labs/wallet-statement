import { TOKENS, type TokenConfig } from './tokens.js';

const AVNU_API = 'https://starknet.api.avnu.fi/swap/v2/tokens';
const COINGECKO_LIST_API = 'https://api.coingecko.com/api/v3/coins/list?include_platform=true';
const CACHE_TTL = 30 * 60 * 1000; // 30 min

let cachedTokens: TokenConfig[] | null = null;
let cacheTime = 0;

function normalizeAddress(addr: string): string {
  return addr.replace(/^0x0*/i, '').toLowerCase();
}

async function fetchCoinGeckoStarknetMap(): Promise<
  Map<string, { coingeckoId: string; name: string; symbol: string }>
> {
  const res = await fetch(COINGECKO_LIST_API);
  if (!res.ok) throw new Error(`CoinGecko list API error: ${res.status}`);
  const data = await res.json();

  const map = new Map<string, { coingeckoId: string; name: string; symbol: string }>();
  for (const coin of data) {
    const snAddr = coin.platforms?.starknet;
    if (snAddr) {
      map.set(normalizeAddress(snAddr), {
        coingeckoId: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
      });
    }
  }
  return map;
}

async function fetchAllAvnuTokens(): Promise<
  { name: string; symbol: string; address: string; decimals: number }[]
> {
  const all: { name: string; symbol: string; address: string; decimals: number }[] = [];
  let page = 0;
  const size = 100;

  while (true) {
    const url = `${AVNU_API}?page=${page}&size=${size}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`AVNU API error: ${res.status}`);
    const data = await res.json();
    const items = data.content ?? [];

    for (const t of items) {
      all.push({
        name: t.name,
        symbol: t.symbol,
        address: t.address,
        decimals: t.decimals,
      });
    }

    if (items.length < size) break;
    page++;
  }

  return all;
}

export async function fetchAvnuTokens(): Promise<TokenConfig[]> {
  if (cachedTokens && Date.now() - cacheTime < CACHE_TTL) {
    return cachedTokens;
  }

  const [cgMap, avnuTokens] = await Promise.all([
    fetchCoinGeckoStarknetMap(),
    fetchAllAvnuTokens(),
  ]);

  const result: TokenConfig[] = [];
  const seen = new Set<string>();

  // Build static token lookup for better names (e.g. USDC.e vs USDC)
  const staticMap = new Map(TOKENS.map((t) => [normalizeAddress(t.address), t]));

  for (const t of avnuTokens) {
    const normalized = normalizeAddress(t.address);
    if (seen.has(normalized)) continue;
    seen.add(normalized);

    const cgInfo = cgMap.get(normalized);
    if (!cgInfo) continue; // Skip tokens without CoinGecko price data

    // Prefer static token names when available (better naming)
    const staticToken = staticMap.get(normalized);
    result.push({
      symbol: staticToken?.symbol ?? t.symbol,
      name: staticToken?.name ?? t.name,
      address: t.address,
      decimals: t.decimals,
      coingeckoId: cgInfo.coingeckoId,
    });
  }

  // Add CoinGecko tokens not found in AVNU (use static TOKENS for decimals)
  for (const [normalized, cgInfo] of cgMap) {
    if (seen.has(normalized)) continue;
    const staticToken = staticMap.get(normalized);
    if (staticToken) {
      result.push({
        ...staticToken,
        coingeckoId: cgInfo.coingeckoId,
      });
      seen.add(normalized);
    }
  }

  cachedTokens = result;
  cacheTime = Date.now();
  console.log(`Fetched ${result.length} tokens (AVNU + CoinGecko merge)`);
  return result;
}
