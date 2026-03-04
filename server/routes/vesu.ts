import { Router, Request, Response } from 'express';
import { getVesuV2Pools, getVesuPositions } from '../lib/vesu.js';

const router = Router();

// GET /api/vesu/pools
router.get('/vesu/pools', async (_req: Request, res: Response) => {
  try {
    const pools = await getVesuV2Pools();
    res.json({ pools });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/vesu/positions
router.post('/vesu/positions', async (req: Request, res: Response) => {
  try {
    const { accountAddress, blockNumber } = req.body;
    const positions = await getVesuPositions(accountAddress, blockNumber);
    res.json({ positions });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
