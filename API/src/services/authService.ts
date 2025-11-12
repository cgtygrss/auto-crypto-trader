import User from '../db/users/user';
import { IUser } from '../interfaces/users/IUser';
import { verifyRefreshToken } from '../middlewares/authentication';
import { JwtPayload } from 'jsonwebtoken';

/**
 * Generate a random username
 */
function generateRandomName(): string {
  const adjectives = [
    'Happy', 'Lucky', 'Swift', 'Bright', 'Bold', 'Clever', 'Wise', 'Calm',
    'Mighty', 'Silent', 'Royal', 'Golden', 'Silver', 'Cosmic', 'Epic', 'Noble',
    'Fierce', 'Gentle', 'Wild', 'Smart', 'Quick', 'Strong', 'Cool', 'Sharp',
    'Brave', 'Cyber', 'Mystic', 'Quantum', 'Stellar', 'Thunder', 'Shadow', 'Crystal',
    'Diamond', 'Turbo', 'Ninja', 'Phoenix', 'Dragon', 'Titan', 'Omega', 'Alpha',
    'Prime', 'Ultra', 'Mega', 'Super', 'Hyper', 'Neo', 'Legendary', 'Elite'
  ];
  
  const nouns = [
    'Trader', 'Investor', 'Player', 'User', 'Builder', 'Explorer', 'Hunter', 'Master',
    'Warrior', 'Knight', 'Wizard', 'Champion', 'Hero', 'Legend', 'Titan', 'Guardian',
    'Ranger', 'Seeker', 'Voyager', 'Pioneer', 'Chief', 'Captain', 'Commander', 'Admiral',
    'Emperor', 'King', 'Lord', 'Baron', 'Duke', 'Merchant', 'Dealer', 'Mogul',
    'Tycoon', 'Broker', 'Agent', 'Operative', 'Specialist', 'Expert', 'Genius', 'Prodigy',
    'Maverick', 'Ace', 'Strategist', 'Analyst', 'Architect', 'Engineer', 'Developer', 'Creator'
  ];
  
  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  const randomNumber = Math.floor(Math.random() * 9999);
  return `${randomAdjective}${randomNoun}${randomNumber}`;
}

class AuthService {
    /**
     * Register a new user
     */
    async register(email: string, password: string, name?: string) {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error('User already exists');
        }

        // Generate random name if not provided
        const userName = name || generateRandomName();

        // Create user (password will be hashed by pre-save hook)
        const user = await User.create({
            email,
            password,
            name: userName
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
     * Refresh access token
     */
    async refreshToken(refreshToken: string) {
        try {
            const decoded = verifyRefreshToken(refreshToken) as JwtPayload;

            if (!decoded || typeof decoded === 'string') {
                throw new Error('Invalid token format');
            }

            const user = await User.findById(decoded.userId).select('+refreshToken');

            if (!user) {
                throw new Error('User not found');
            }

            // Check if token version matches
            if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== user.tokenVersion) {
                throw new Error('Token is no longer valid. Please login again.');
            }

            // Verify the refresh token matches
            if (user.refreshToken !== refreshToken) {
                throw new Error('Invalid refresh token');
            }

            // Generate new tokens with current token version
            const { accessToken, refreshToken: newRefreshToken } = user.generateTokens();

            // Update refresh token
            user.refreshToken = newRefreshToken;
            await user.save();

            return {
                accessToken,
                refreshToken: newRefreshToken
            };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to refresh token');
        }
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
     * Logout user from all devices (invalidate all refresh tokens)
     */
    async logoutAllSessions(userId: string) {
        const user = await User.findById(userId);

        if (!user) {
            throw new Error('User not found');
        }

        // Clear all refresh tokens
        user.refreshToken = undefined;
        await user.save();

        return {
            message: 'Logged out from all devices successfully'
        };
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
