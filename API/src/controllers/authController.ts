import { Request, Response } from 'express';
import authService from '../services/authService';

class AuthController {
    /**
     * Register a new user
     * @route POST /api/auth/register
     * @access Public
     */
    async register(req: Request, res: Response): Promise<void> {
        try {
            const { email, password, name } = req.body;

            // Validation
            if (!email || !password) {
                res.sendBadRequest('Email and password are required');
                return;
            }

            // Validate email format
            if (!authService.validateEmail(email)) {
                res.sendBadRequest('Invalid email format');
                return;
            }

            // Validate password strength
            const passwordValidation = authService.validatePassword(password);
            if (!passwordValidation.valid) {
                res.sendBadRequest(passwordValidation.message || 'Invalid password');
                return;
            }

            const result = await authService.register(email, password, name);

            res.sendCreated(result, 'User registered successfully');
        } catch (error: any) {
            if (error.message === 'User with this email already exists') {
                res.sendConflict(error.message);
            } else {
                res.sendServerError('Registration failed', error);
            }
        }
    }

    /**
     * Login user
     * @route POST /api/auth/login
     * @access Public
     */
    async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                res.sendBadRequest('Email and password are required');
                return;
            }

            const result = await authService.login(email, password);

            res.sendSuccess(result, 'Login successful');
        } catch (error: any) {
            if (error.message === 'Invalid credentials') {
                res.sendUnauthorized(error.message);
            } else {
                res.sendServerError('Login failed', error);
            }
        }
    }

    /**
     * Refresh access token
     * @route POST /api/auth/refresh
     * @access Public
     */
    async refreshToken(req: Request, res: Response): Promise<void> {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                res.sendBadRequest('Refresh token is required');
                return;
            }

            const result = await authService.refreshToken(refreshToken);

            res.sendSuccess(result, 'Token refreshed successfully');
        } catch (error: any) {
            if (
                error.message === 'Invalid or expired refresh token' ||
                error.message === 'Invalid refresh token' ||
                error.message === 'User not found' ||
                error.message === 'User account is deactivated'
            ) {
                res.sendUnauthorized(error.message);
            } else {
                res.sendServerError('Token refresh failed', error);
            }
        }
    }

    /**
     * Logout user
     * @route POST /api/auth/logout
     * @access Private
     */
    async logout(req: Request, res: Response): Promise<void> {
        try {
            if (!req.user) {
                res.sendUnauthorized('Not authenticated');
                return;
            }

            await authService.logout(req.user.id);

            res.sendSuccess(null, 'Logged out successfully');
        } catch (error: any) {
            res.sendServerError('Logout failed', error);
        }
    }
}

export default new AuthController();
