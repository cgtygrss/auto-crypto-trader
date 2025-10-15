import { Router, Request, Response } from 'express';
import { generateToken, authenticate, rateLimit } from '../middlewares/authentication';
import User from '../db/users/user';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', rateLimit(10, 15 * 60 * 1000), async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;

        // Validation
        if (!email || !password) {
            res.sendBadRequest('Email and password are required');
            return;
        }

        if (password.length < 6) {
            res.sendBadRequest('Password must be at least 6 characters');
            return;
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.sendConflict('User with this email already exists');
            return;
        }

        // Create user (password will be hashed by pre-save hook)
        const user = await User.create({
            email,
            password,
            name
        });

        // Generate JWT token
        const token = user.generateAuthToken();

        res.sendCreated(
            {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role
                },
                token
            },
            'User registered successfully'
        );
    } catch (error: any) {
        if (error.code === 11000) {
            res.sendConflict('User with this email already exists');
        } else {
            res.sendServerError('Registration failed', error);
        }
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', rateLimit(10, 15 * 60 * 1000), async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            res.sendBadRequest('Email and password are required');
            return;
        }

        // Find user and include password field
        const user = await User.findOne({ email, isActive: true }).select('+password');

        if (!user) {
            res.sendUnauthorized('Invalid credentials');
            return;
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            res.sendUnauthorized('Invalid credentials');
            return;
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Generate JWT token
        const token = user.generateAuthToken();

        res.sendSuccess(
            {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    lastLogin: user.lastLogin
                },
                token
            },
            'Login successful'
        );
    } catch (error) {
        res.sendServerError('Login failed', error);
    }
});

/**
 * POST /api/auth/logout
 * Logout user (client should delete token)
 */
router.post('/logout', authenticate, (req: Request, res: Response) => {
    // Clear cookie if using cookies
    res.clearCookie('token');
    
    res.sendSuccess(null, 'Logged out successfully');
});

/**
 * GET /api/auth/me
 * Get current user profile (requires authentication)
 */
router.get('/me', authenticate, async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User profile retrieved');
    } catch (error) {
        res.sendServerError('Failed to fetch profile', error);
    }
});

/**
 * POST /api/auth/change-password
 * Change user password
 */
router.post('/change-password', authenticate, async (req: Request, res: Response) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            res.sendBadRequest('Current password and new password are required');
            return;
        }

        if (newPassword.length < 6) {
            res.sendBadRequest('New password must be at least 6 characters');
            return;
        }

        const user = await User.findById(req.user!.id).select('+password');

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        // Verify current password
        const isPasswordValid = await user.comparePassword(currentPassword);

        if (!isPasswordValid) {
            res.sendUnauthorized('Current password is incorrect');
            return;
        }

        // Update password (will be hashed by pre-save hook)
        user.password = newPassword;
        await user.save();

        res.sendSuccess(null, 'Password changed successfully');
    } catch (error) {
        res.sendServerError('Failed to change password', error);
    }
});

export default router;
