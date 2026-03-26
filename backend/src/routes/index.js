import express from 'express';
import { signup, login } from '../controllers/authController.js';
import { getVestingByWallet, getTotalVested } from '../controllers/vestingController.js';
import { signupLimiter, apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/signup', signupLimiter, signup);
router.post('/login', apiLimiter, login);
router.get('/vesting/:wallet', apiLimiter, getVestingByWallet);
router.get('/analytics/total-vested', apiLimiter, getTotalVested);

export default router;
