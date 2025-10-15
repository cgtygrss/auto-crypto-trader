import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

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
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-this-in-production';

// Token expiry times
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d'; // 7 days

/**
 * Generate access token (short-lived)
 */
export const generateAccessToken = (payload: object): string => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY } as jwt.SignOptions);
};

/**
 * Generate refresh token (long-lived)
 */
export const generateRefreshToken = (payload: object): string => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY } as jwt.SignOptions);
};

/**
 * Generate both access and refresh tokens
 */
export const generateTokens = (payload: object): { accessToken: string; refreshToken: string } => {
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    return { accessToken, refreshToken };
};

/**
 * Legacy method - kept for backward compatibility
 * Generate JWT token for user
 */
export const generateToken = (payload: object, expiresIn: string | number = ACCESS_TOKEN_EXPIRY): string => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): any => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): any => {
    try {
        return jwt.verify(token, JWT_REFRESH_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Legacy method - kept for backward compatibility
 * Verify JWT token
 */
export const verifyToken = (token: string): any => {
    return verifyAccessToken(token);
};

/**
 * Extract token from request headers
 */
const extractToken = (req: Request): string | null => {
    // Check Authorization header (Bearer token)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.substring(7);
    }

    // Check x-access-token header
    const accessToken = req.headers['x-access-token'] as string;
    if (accessToken) {
        return accessToken;
    }

    // Check cookies
    if (req.cookies && req.cookies.token) {
        return req.cookies.token;
    }

    // Check query parameter
    if (req.query && req.query.token) {
        return req.query.token as string;
    }

    return null;
};

/**
 * Main authentication middleware
 * Verifies JWT token and attaches user to request object
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extract token from request
        const token = extractToken(req);

        if (!token) {
            return res.sendUnauthorized('Authentication token is required');
        }

        // Verify token
        const decoded = verifyToken(token);

        if (!decoded) {
            return res.sendUnauthorized('Invalid or expired token');
        }

        // Attach user and token to request object
        req.user = decoded;
        req.token = token;

        next();
    } catch (error) {
        console.error('Authentication error:', error);
        return res.sendUnauthorized('Authentication failed');
    }
};

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require authentication
 */
export const optionalAuthenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = extractToken(req);

        if (token) {
            const decoded = verifyToken(token);
            if (decoded) {
                req.user = decoded;
                req.token = token;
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
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.sendUnauthorized('Authentication required');
        }

        if (!req.user.role) {
            return res.sendForbidden('User role not found');
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.sendForbidden(`Access denied. Required role: ${allowedRoles.join(' or ')}`);
        }

        next();
    };
};

/**
 * Check if user owns the resource
 * Useful for routes like /users/:id where users can only access their own data
 */
export const isOwner = (userIdParam: string = 'id') => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.sendUnauthorized('Authentication required');
        }

        const resourceUserId = req.params[userIdParam];

        if (req.user.id !== resourceUserId && req.user.role !== 'admin') {
            return res.sendForbidden('You can only access your own resources');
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
    return (req: Request, res: Response, next: NextFunction) => {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();

        let requestData = requestCounts.get(ip);

        if (!requestData || now > requestData.resetTime) {
            requestData = {
                count: 1,
                resetTime: now + windowMs
            };
            requestCounts.set(ip, requestData);
            return next();
        }

        if (requestData.count >= maxRequests) {
            return res.status(429).json({
                success: false,
                statusCode: 429,
                message: 'Too many requests, please try again later',
                retryAfter: Math.ceil((requestData.resetTime - now) / 1000)
            });
        }

        requestData.count++;
        next();
    };
};

/**
 * API Key authentication middleware
 * For service-to-service communication
 */
export const authenticateApiKey = (req: Request, res: Response, next: NextFunction) => {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
        return res.sendUnauthorized('API key is required');
    }

    // TODO: Validate API key against database
    const validApiKeys = process.env.API_KEYS?.split(',') || [];

    if (!validApiKeys.includes(apiKey)) {
        return res.sendUnauthorized('Invalid API key');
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
    verifyToken
};
