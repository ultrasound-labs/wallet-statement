const BASE_URL = 'https://api.coingecko.com/api/v3';

interface PriceData {
  [currency: string]: number;
}

// In-memory cache to respect rate limits
const cache = new Map<string, { data: PriceData; timestamp: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

export async function getHistoricalPrice(
  coingeckoId: string,
  date: Date,
  vsCurrencies: string[],
): Promise<PriceData> {
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = date.getUTCFullYear();
  const dateStr = `${dd}-${mm}-${yyyy}`;

  const cacheKey = `${coingeckoId}_${dateStr}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const apiKey = process.env.COINGECKO_API_KEY;
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers['x-cg-demo-api-key'] = apiKey;
  }

  const url = `${BASE_URL}/coins/${coingeckoId}/history?date=${dateStr}`;
  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(
      `CoinGecko API error: ${response.status} ${response.statusText}`,
    );
  }

  const data = await response.json();
  const prices: PriceData = {};

  if (data.market_data?.current_price) {
    for (const cur of vsCurrencies) {
      const key = cur.toLowerCase();
      if (data.market_data.current_price[key] !== undefined) {
        prices[key] = data.market_data.current_price[key];
      }
    }
  }

  cache.set(cacheKey, { data: prices, timestamp: Date.now() });
  return prices;
}
