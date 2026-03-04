import { Router, Request, Response } from 'express';
import { findBlockByDate } from '../lib/blockSearch.js';
import { getBalanceAtBlock, getBlockByNumber } from '../lib/starknetProvider.js';
import { fetchAvnuTokens } from '../lib/avnu.js';
import { TOKENS } from '../lib/tokens.js';

const router = Router();

// POST /api/block-by-date
router.post('/block-by-date', async (req: Request, res: Response) => {
  try {
    const { date } = req.body;
    const targetDate = new Date(`${date}T23:59:59Z`);
    if (isNaN(targetDate.getTime())) {
      res.status(400).json({ error: 'Invalid date format' });
      return;
    }
    const result = await findBlockByDate(targetDate);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/block-info
router.post('/block-info', async (req: Request, res: Response) => {
  try {
    const { blockNumber } = req.body;
    const block = await getBlockByNumber(blockNumber);
    res.json({
      blockNumber: block.block_number,
      timestamp: block.timestamp,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/balances
router.post('/balances', async (req: Request, res: Response) => {
  try {
    const { accountAddress, blockNumber, tokenAddresses } = req.body;
    if (!tokenAddresses || tokenAddresses.length === 0) {
      res.json({ balances: {} });
      return;
    }

    const balances: Record<string, string> = {};

    await Promise.all(
      tokenAddresses.map(async (addr: string) => {
        try {
          const rawBalance = await getBalanceAtBlock(
            addr,
            accountAddress,
            blockNumber,
          );
          balances[addr] = rawBalance.toString();
        } catch {
          balances[addr] = '0';
        }
      }),
    );

    res.json({ balances });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tokens
router.get('/tokens', async (_req: Request, res: Response) => {
  try {
    const tokens = await fetchAvnuTokens();
    res.json({ tokens });
  } catch (err: any) {
    console.error('Failed to fetch token list, falling back to static list:', err.message);
    res.json({ tokens: TOKENS });
  }
});

export default router;
