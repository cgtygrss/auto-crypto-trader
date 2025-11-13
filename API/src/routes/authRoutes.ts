import express from 'express';
import { authenticate } from '../middlewares/authentication';
import {
  validateRegister,
  validateLogin,
  validateRefreshToken
} from '../middlewares/validationHandler';

import {
  registerController,
  loginController,
  refreshTokenController,
  logoutController
} from '../controllers/authController';

const router = express.Router();

/**
 * Public routes
 */

// Register a new user
router.post('/register', validateRegister, registerController);

// Login user
router.post('/login', validateLogin, loginController);

// Refresh access token
router.post('/refresh', validateRefreshToken, refreshTokenController);

/**
 * Protected routes (require authentication)
 */

// Logout user
router.post('/logout', authenticate, logoutController);

export default router;
