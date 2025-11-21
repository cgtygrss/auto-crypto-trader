import express from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import tokenMonitorRoutes from './tokenMonitorRoutes';
import traderRoutes from './traderRoutes';

const router = express.Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/token-monitor', tokenMonitorRoutes);
router.use('/traders', traderRoutes);

export default router;