import express from 'express';
import { validationHandler } from '../middlewares/validationHandler';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import solanaRoutes from './solanaRoutes';

const app = express();

app.use(express.json());

// Global validation (runs for all routes)
app.use(validationHandler);

// Mount route modules
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/solana', solanaRoutes);

// Health check route
app.get('/health', (req, res) => {
    res.sendSuccess({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    }, 'API is healthy');
});

export default app;
