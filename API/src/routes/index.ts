import { Router } from 'express';
import userRoutes from './userRoutes';
import accountRoutes from './accountRoutes';
import authRoutes from './authRoutes';

const router = Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/accounts', accountRoutes);

// Health check route
router.get('/health', (req, res) => {
    res.sendSuccess({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    }, 'API is healthy');
});

export default router;
