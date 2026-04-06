import { Router, Request, Response } from 'express';
import { createOrUpdateRecord, getRecordsByUser, getRecordByUserAndDate } from '../models/record.js';
import { calculateReward, calculateMonthlyStats, calculateWeightStats } from '../utils/calculate.js';
import { authenticateToken } from '../middleware/auth.js';
import { RewardLevel } from '../types/index.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Get all records for current user
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { startDate, endDate, limit, offset } = req.query;

    const records = await getRecordsByUser(req.user.id, {
      startDate: startDate as string,
      endDate: endDate as string,
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined,
    });

    res.json({ records });
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get record for specific date
router.get('/:date', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { date } = req.params;
    const record = await getRecordByUserAndDate(req.user.id, date);

    if (!record) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    res.json({ record });
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create or update steps record
router.post('/steps', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { date, steps } = req.body;

    if (!date || steps === undefined) {
      res.status(400).json({ error: 'Date and steps are required' });
      return;
    }

    // Calculate reward
    const { reward, level } = calculateReward(steps, {
      basicThreshold: req.user.basicThreshold,
      premiumThreshold: req.user.premiumThreshold,
      basicReward: req.user.basicReward,
      premiumReward: req.user.premiumReward,
    });

    // Get existing record to preserve weight
    const existing = await getRecordByUserAndDate(req.user.id, date);

    const record = await createOrUpdateRecord(req.user.id, date, {
      steps,
      reward,
      achieved: level !== 'none',
      level,
      weight: existing?.weight,
    });

    if (!record) {
      res.status(500).json({ error: 'Failed to save record' });
      return;
    }

    res.json({ record });
  } catch (error) {
    console.error('Save steps error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create or update weight record
router.post('/weight', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { date, weight } = req.body;

    if (!date || weight === undefined) {
      res.status(400).json({ error: 'Date and weight are required' });
      return;
    }

    // Get existing record to preserve steps data
    const existing = await getRecordByUserAndDate(req.user.id, date);

    const record = await createOrUpdateRecord(req.user.id, date, {
      steps: existing?.steps || 0,
      reward: existing?.reward || 0,
      achieved: existing?.achieved || false,
      level: existing?.level || 'none',
      weight,
    });

    if (!record) {
      res.status(500).json({ error: 'Failed to save record' });
      return;
    }

    res.json({ record });
  } catch (error) {
    console.error('Save weight error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update both steps and weight
router.post('/', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { date, steps, weight } = req.body;

    if (!date) {
      res.status(400).json({ error: 'Date is required' });
      return;
    }

    let reward = 0;
    let level: RewardLevel = 'none';
    let achieved = false;

    // Calculate reward if steps provided
    if (steps !== undefined) {
      const result = calculateReward(steps, {
        basicThreshold: req.user.basicThreshold,
        premiumThreshold: req.user.premiumThreshold,
        basicReward: req.user.basicReward,
        premiumReward: req.user.premiumReward,
      });
      reward = result.reward;
      level = result.level;
      achieved = level !== 'none';
    }

    const record = await createOrUpdateRecord(req.user.id, date, {
      steps,
      reward,
      achieved,
      level,
      weight,
    });

    if (!record) {
      res.status(500).json({ error: 'Failed to save record' });
      return;
    }

    res.json({ record });
  } catch (error) {
    console.error('Save record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get monthly stats
router.get('/stats/monthly', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { month } = req.query;
    const monthStr = month as string || new Date().toISOString().slice(0, 7);

    const records = await getRecordsByUser(req.user.id, {
      startDate: `${monthStr}-01`,
      endDate: `${monthStr}-31`,
    });

    const stats = calculateMonthlyStats(records, monthStr);

    res.json({ stats });
  } catch (error) {
    console.error('Get monthly stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get weight stats
router.get('/stats/weight', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { days } = req.query;
    const daysNum = days ? parseInt(days as string) : 30;

    // Calculate start date
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysNum);

    const records = await getRecordsByUser(req.user.id, {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });

    const stats = calculateWeightStats(records);

    res.json({ stats });
  } catch (error) {
    console.error('Get weight stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
