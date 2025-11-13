import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import User from '../db/users/user';
import dotenv from 'dotenv';

dotenv.config();

// Extend Express Request to include user property
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email?: string;
                role?: string;
                [key: string]: any;
            };
            token?: string;
        }
    }
}

// JWT secret keys - should be in environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-this-in-production';

// Token expiry times
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d'; // 7 days

/**
 * Generate access token
 */
export const generateAccessToken = (payload: Record<string, any>): string => {
    return jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRY } as jwt.SignOptions
    );
};

/**
 * Generate refresh token
 */
export const generateRefreshToken = (payload: Record<string, any>): string => {
    return jwt.sign(
        payload,
        REFRESH_TOKEN_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRY } as jwt.SignOptions
    );
};

/**
 * Generate both tokens
 */
export const generateTokens = (payload: Record<string, any>): { accessToken: string; refreshToken: string } => {
    return {
        accessToken: generateAccessToken(payload),
        refreshToken: generateRefreshToken(payload)
    };
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): string | JwtPayload => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): string | JwtPayload => {
    try {
        return jwt.verify(token, REFRESH_TOKEN_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

/**
 * Extract token from Authorization header
 */
const extractToken = (req: Request): string | null => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    
    return authHeader.substring(7);
};

/**
 * Verify token (generic)
 */
export const verifyToken = (token: string): string | JwtPayload => {
    return verifyAccessToken(token);
};

/**
 * Generate token (generic - uses access token)
 */
export const generateToken = (payload: Record<string, any>): string => {
    return generateAccessToken(payload);
};

/**
 * Authentication middleware
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                statusCode: 401,
                message: 'No token provided'
            });
            return;
        }

        const token = authHeader.substring(7);
        const decoded = verifyAccessToken(token) as JwtPayload;

        // Fetch user and check token version
        const user = await User.findById(decoded.userId);

        if (!user) {
            res.status(401).json({
                success: false,
                statusCode: 401,
                message: 'User not found'
            });
            return;
        }

        // Check if token version matches
        if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== user.tokenVersion) {
            res.status(401).json({
                success: false,
                statusCode: 401,
                message: 'Token is no longer valid. Please login again.'
            });
            return;
        }

        // Check if user is active
        if (!user.isActive) {
            res.status(403).json({
                success: false,
                statusCode: 403,
                message: 'Account is deactivated'
            });
            return;
        }

        req.user = {
            id: user._id.toString(),
            email: user.email,
            role: user.role
        };

        next();
    } catch (error: any) {
        res.status(401).json({
            success: false,
            statusCode: 401,
            message: error.message || 'Invalid or expired token'
        });
    }
};

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require authentication
 */
export const optionalAuthenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = extractToken(req);

        if (token) {
            const decoded = verifyToken(token) as JwtPayload;
            if (decoded && typeof decoded !== 'string') {
                const user = await User.findById(decoded.userId);
                if (user && user.isActive) {
                    req.user = {
                        id: user._id.toString(),
                        email: user.email,
                        role: user.role
                    };
                    req.token = token;
                }
            }
        }

        next();
    } catch (error) {
        // Don't fail, just continue without user
        next();
    }
};

/**
 * Role-based authorization middleware
 * Checks if authenticated user has required role(s)
 */
export const authorize = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                statusCode: 401,
                message: 'Authentication required'
            });
            return;
        }

        if (!req.user.role) {
            res.status(403).json({
                success: false,
                statusCode: 403,
                message: 'User role not found'
            });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                statusCode: 403,
                message: `Access denied. Required role: ${allowedRoles.join(' or ')}`
            });
            return;
        }

        next();
    };
};

/**
 * Check if user owns the resource
 * Useful for routes like /users/:id where users can only access their own data
 */
export const isOwner = (userIdParam: string = 'id') => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                statusCode: 401,
                message: 'Authentication required'
            });
            return;
        }

        const resourceUserId = req.params[userIdParam];

        if (req.user.id !== resourceUserId && req.user.role !== 'admin') {
            res.status(403).json({
                success: false,
                statusCode: 403,
                message: 'You can only access your own resources'
            });
            return;
        }

        next();
    };
};

/**
 * Rate limiting helper (basic implementation)
 * Tracks requests per IP address
 */
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = (maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();

        let requestData = requestCounts.get(ip);

        if (!requestData || now > requestData.resetTime) {
            requestData = {
                count: 1,
                resetTime: now + windowMs
            };
            requestCounts.set(ip, requestData);
            next();
            return;
        }

        if (requestData.count >= maxRequests) {
            res.status(429).json({
                success: false,
                statusCode: 429,
                message: 'Too many requests, please try again later',
                retryAfter: Math.ceil((requestData.resetTime - now) / 1000)
            });
            return;
        }

        requestData.count++;
        next();
    };
};

/**
 * API Key authentication middleware
 * For service-to-service communication
 */
export const authenticateApiKey = (req: Request, res: Response, next: NextFunction): void => {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
        res.status(401).json({
            success: false,
            statusCode: 401,
            message: 'API key is required'
        });
        return;
    }

    // TODO: Validate API key against database
    const validApiKeys = process.env.API_KEYS?.split(',') || [];

    if (!validApiKeys.includes(apiKey)) {
        res.status(401).json({
            success: false,
            statusCode: 401,
            message: 'Invalid API key'
        });
        return;
    }

    next();
};

export default {
    authenticate,
    optionalAuthenticate,
    authorize,
    isOwner,
    rateLimit,
    authenticateApiKey,
    generateToken,
    verifyToken,
    generateTokens,
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken
};
