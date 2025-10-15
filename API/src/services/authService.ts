import User from '../db/users/user';
import { IUser } from '../interfaces/users/IUser';

class AuthService {
    /**
     * Register a new user
     */
    async register(email: string, password: string, name?: string) {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Create user (password will be hashed by pre-save hook)
        const user = await User.create({
            email,
            password,
            name
        });

        // Generate access and refresh tokens
        const { accessToken, refreshToken } = user.generateTokens();

        // Save refresh token to database
        user.refreshToken = refreshToken;
        await user.save();

        return {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role
            },
            accessToken,
            refreshToken
        };
    }

    /**
     * Login user
     */
    async login(email: string, password: string) {
        // Find user and include password field
        const user = await User.findOne({ email, isActive: true }).select('+password');

        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            throw new Error('Invalid credentials');
        }

        // Update last login
        user.lastLogin = new Date();

        // Generate access and refresh tokens
        const { accessToken, refreshToken } = user.generateTokens();

        // Save refresh token to database
        user.refreshToken = refreshToken;
        await user.save();

        return {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
                lastLogin: user.lastLogin
            },
            accessToken,
            refreshToken
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string) {
        if (!refreshToken) {
            throw new Error('Refresh token is required');
        }

        // verifyRefreshToken is imported from authentication middleware
        const { verifyRefreshToken } = require('../middlewares/authentication');
        
        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        if (!decoded) {
            throw new Error('Invalid or expired refresh token');
        }

        // Find user and verify refresh token matches
        const user = await User.findById(decoded.id).select('+refreshToken');

        if (!user) {
            throw new Error('User not found');
        }

        if (!user.isActive) {
            throw new Error('User account is deactivated');
        }

        // Verify the refresh token matches the one stored in database
        if (user.refreshToken !== refreshToken) {
            throw new Error('Invalid refresh token');
        }

        // Generate new access token
        const newAccessToken = user.generateAccessToken();

        // Rotate refresh token (more secure)
        const newRefreshToken = user.generateRefreshToken();
        user.refreshToken = newRefreshToken;
        await user.save();

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }

    /**
     * Logout user
     */
    async logout(userId: string) {
        // Remove refresh token from database
        await User.findByIdAndUpdate(userId, { 
            $unset: { refreshToken: 1 } 
        });

        return { message: 'Logged out successfully' };
    }

    /**
     * Get current user profile
     */
    async getCurrentUser(userId: string) {
        const user = await User.findById(userId).select('-password');

        if (!user) {
            throw new Error('User not found');
        }

        return user;
    }

    /**
     * Change password
     */
    async changePassword(userId: string, currentPassword: string, newPassword: string) {
        const user = await User.findById(userId).select('+password');

        if (!user) {
            throw new Error('User not found');
        }

        // Verify current password
        const isPasswordValid = await user.comparePassword(currentPassword);

        if (!isPasswordValid) {
            throw new Error('Current password is incorrect');
        }

        // Update password (will be hashed by pre-save hook)
        user.password = newPassword;
        await user.save();

        return { message: 'Password changed successfully' };
    }

    /**
     * Validate email format
     */
    validateEmail(email: string): boolean {
        const emailRegex = /^\S+@\S+\.\S+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     */
    validatePassword(password: string): { valid: boolean; message?: string } {
        if (!password) {
            return { valid: false, message: 'Password is required' };
        }

        if (password.length < 6) {
            return { valid: false, message: 'Password must be at least 6 characters' };
        }

        return { valid: true };
    }
}

export default new AuthService();
