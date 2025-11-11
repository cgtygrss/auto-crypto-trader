import { Request, Response } from 'express';
import authService from '../services/authService';
import asyncHandler from '../middlewares/asyncHandler';

class AuthController {
    /**
     * Register a new user
     * @route POST /api/auth/register
     * @access Public
     */
    register = asyncHandler(async (req: Request, res: Response) => {
        const { email, password, name } = req.body;

        if (!email || !password) {
            res.sendBadRequest('Email and password are required');
            return;
        }

        if (!authService.validateEmail(email)) {
            res.sendBadRequest('Invalid email format');
            return;
        }

        const passwordValidation = authService.validatePassword(password);
        if (!passwordValidation.valid) {
            res.sendBadRequest(passwordValidation.message || 'Invalid password');
            return;
        }

        const result = await authService.register(email, password, name);
        res.sendCreated(result, 'User registered successfully');
    });

    /**
     * Login user
     * @route POST /api/auth/login
     * @access Public
     */
    login = asyncHandler(async (req: Request, res: Response) => {
        const { email, password } = req.body;

        if (!email || !password) {
            res.sendBadRequest('Email and password are required');
            return;
        }

        const result = await authService.login(email, password);
        res.sendSuccess(result, 'Login successful');
    });

    /**
     * Refresh access token
     * @route POST /api/auth/refresh
     * @access Public
     */
    refreshToken = asyncHandler(async (req: Request, res: Response) => {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.sendBadRequest('Refresh token is required');
            return;
        }

        const result = await authService.refreshToken(refreshToken);
        res.sendSuccess(result, 'Token refreshed successfully');
    });

    /**
     * Logout user
     * @route POST /api/auth/logout
     * @access Private
     */
    logout = asyncHandler(async (req: Request, res: Response) => {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        await authService.logout(req.user.id);
        res.sendSuccess(null, 'Logged out successfully');
    });
}

export default new AuthController();
