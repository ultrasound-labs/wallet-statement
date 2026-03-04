import { Router, Request, Response } from 'express';
import { getHistoricalPrice } from '../lib/coingecko.js';
import { TOKENS } from '../lib/tokens.js';

const router = Router();

// POST /api/prices
router.post('/prices', async (req: Request, res: Response) => {
  try {
    const { date, currency, coingeckoIds } = req.body;
    const targetDate = new Date(`${date}T00:00:00Z`);

    const idsToFetch: string[] = coingeckoIds
      ? coingeckoIds
      : TOKENS.map((t) => t.coingeckoId);

    const prices: Record<string, number> = {};

    // Fetch sequentially to respect CoinGecko rate limits
    for (const id of idsToFetch) {
      try {
        const priceData = await getHistoricalPrice(id, targetDate, [currency]);
        prices[id] = priceData[currency.toLowerCase()] ?? 0;
      } catch {
        prices[id] = 0;
      }
    }

    res.json({ prices });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
