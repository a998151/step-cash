import { Router, Request, Response } from 'express';
import { updateUserSettings } from '../models/user.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Get current user settings
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    res.json({
      settings: {
        dailyGoal: req.user.dailyGoal,
        basicThreshold: req.user.basicThreshold,
        premiumThreshold: req.user.premiumThreshold,
        basicReward: req.user.basicReward,
        premiumReward: req.user.premiumReward,
        targetWeight: req.user.targetWeight,
        height: req.user.height,
      },
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update settings
router.patch('/', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const {
      dailyGoal,
      basicThreshold,
      premiumThreshold,
      basicReward,
      premiumReward,
      targetWeight,
      height,
    } = req.body;

    const success = await updateUserSettings(req.user.id, {
      dailyGoal,
      basicThreshold,
      premiumThreshold,
      basicReward,
      premiumReward,
      targetWeight,
      height,
    });

    if (!success) {
      res.status(500).json({ error: 'Failed to update settings' });
      return;
    }

    res.json({
      message: 'Settings updated successfully',
      settings: {
        dailyGoal: dailyGoal ?? req.user.dailyGoal,
        basicThreshold: basicThreshold ?? req.user.basicThreshold,
        premiumThreshold: premiumThreshold ?? req.user.premiumThreshold,
        basicReward: basicReward ?? req.user.basicReward,
        premiumReward: premiumReward ?? req.user.premiumReward,
        targetWeight: targetWeight ?? req.user.targetWeight,
        height: height ?? req.user.height,
      },
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
