import { Router } from 'express';
import authController from '../controllers/authController';
import { authenticate, rateLimit } from '../middlewares/authentication';

const router = Router();

/**
 * Public routes
 */

// Register a new user
router.post('/register', rateLimit(10, 15 * 60 * 1000), authController.register);

// Login user
router.post('/login', rateLimit(10, 15 * 60 * 1000), authController.login);

// Refresh access token
router.post('/refresh', rateLimit(20, 15 * 60 * 1000), authController.refreshToken);

/**
 * Protected routes (require authentication)
 */

// Logout user
router.post('/logout', authenticate, authController.logout);

// Get current user profile
router.get('/me', authenticate, authController.getCurrentUser);

// Change password
router.post('/change-password', authenticate, authController.changePassword);

export default router;
