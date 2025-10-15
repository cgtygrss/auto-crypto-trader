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

    /**
     * Get current user profile
     * @route GET /api/auth/me
     * @access Private
     */
    async getCurrentUser(req: Request, res: Response): Promise<void> {
        try {
            if (!req.user) {
                res.sendUnauthorized('Not authenticated');
                return;
            }

            const user = await authService.getCurrentUser(req.user.id);

            res.sendSuccess(user, 'User profile retrieved');
        } catch (error: any) {
            if (error.message === 'User not found') {
                res.sendNotFound(error.message);
            } else {
                res.sendServerError('Failed to fetch profile', error);
            }
        }
    }

    /**
     * Change user password
     * @route POST /api/auth/change-password
     * @access Private
     */
    async changePassword(req: Request, res: Response): Promise<void> {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                res.sendBadRequest('Current password and new password are required');
                return;
            }

            // Validate new password
            const passwordValidation = authService.validatePassword(newPassword);
            if (!passwordValidation.valid) {
                res.sendBadRequest(passwordValidation.message || 'Invalid password');
                return;
            }

            if (!req.user) {
                res.sendUnauthorized('Not authenticated');
                return;
            }

            const result = await authService.changePassword(
                req.user.id,
                currentPassword,
                newPassword
            );

            res.sendSuccess(null, result.message);
        } catch (error: any) {
            if (error.message === 'Current password is incorrect') {
                res.sendUnauthorized(error.message);
            } else if (error.message === 'User not found') {
                res.sendNotFound(error.message);
            } else {
                res.sendServerError('Failed to change password', error);
            }
        }
    }
}

export default new AuthController();
