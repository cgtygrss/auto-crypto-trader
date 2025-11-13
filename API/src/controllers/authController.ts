import { Request, Response } from 'express';
import asyncHandler from '../middlewares/asyncHandler';
import {
  register,
  login,
  refreshToken as refreshTokenService,
  logout
} from '../services/authService';

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
export const registerController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name } = req.body;

  const result = await register(email, password, name);
  res.sendCreated(result, 'User registered successfully');
});

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const result = await login(email, password);
  res.sendSuccess(result, 'Login successful');
});

/**
 * Refresh access token
 * @route POST /api/auth/refresh
 * @access Public
 */
export const refreshTokenController = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  const result = await refreshTokenService(refreshToken);
  res.sendSuccess(result, 'Token refreshed successfully');
});

/**
 * Logout user
 * @route POST /api/auth/logout
 * @access Private
 */
export const logoutController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  await logout(req.user.id);
  res.sendSuccess(null, 'Logged out successfully');
});