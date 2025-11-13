import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

dotenv.config();

// Extend Express Response to include custom methods
export interface ApiResponse {
    success: boolean;
    message: string;
    data?: any;
    error?: any;
    statusCode: number;
}

// HTTP Status codes enum for better type safety
export enum HttpStatus {
    // Success
    OK = 200,
    CREATED = 201,
    ACCEPTED = 202,
    NO_CONTENT = 204,
    
    // Client Errors
    BAD_REQUEST = 400,
    UNAUTHORIZED = 401,
    FORBIDDEN = 403,
    NOT_FOUND = 404,
    METHOD_NOT_ALLOWED = 405,
    CONFLICT = 409,
    UNPROCESSABLE_ENTITY = 422,
    TOO_MANY_REQUESTS = 429,
    
    // Server Errors
    INTERNAL_SERVER_ERROR = 500,
    NOT_IMPLEMENTED = 501,
    BAD_GATEWAY = 502,
    SERVICE_UNAVAILABLE = 503,
}

// Status code messages
const statusMessages: Record<number, string> = {
    // Success
    200: 'Success',
    201: 'Created',
    202: 'Accepted',
    204: 'No Content',
    
    // Client Errors
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    
    // Server Errors
    500: 'Internal Server Error',
    501: 'Not Implemented',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
};

// Extend Express Response with custom methods
declare global {
    namespace Express {
        interface Response {
            sendSuccess(data?: any, message?: string, statusCode?: number): Response;
            sendError(error: any, message?: string, statusCode?: number): Response;
            sendCreated(data?: any, message?: string): Response;
            sendBadRequest(message?: string, error?: any): Response;
            sendUnauthorized(message?: string): Response;
            sendForbidden(message?: string): Response;
            sendNotFound(message?: string): Response;
            sendConflict(message?: string, error?: any): Response;
            sendServerError(message?: string, error?: any): Response;
        }
    }
}

// Helper function to format response
const formatResponse = (
    success: boolean,
    statusCode: number,
    message?: string,
    data?: any,
    error?: any
): ApiResponse => {
    return {
        success,
        statusCode,
        message: message || statusMessages[statusCode] || 'Unknown Status',
        ...(data !== undefined && { data }),
        ...(error !== undefined && { error: process.env.NODE_ENV === 'production' ? undefined : error })
    };
};

// Response handler middleware
export const responseHandler = (req: Request, res: Response, next: NextFunction) => {
    // Success responses
    res.sendSuccess = function(data?: any, message?: string, statusCode: number = HttpStatus.OK) {
        const response = formatResponse(true, statusCode, message, data);
        return this.status(statusCode).json(response);
    };

    res.sendCreated = function(data?: any, message?: string) {
        const response = formatResponse(true, HttpStatus.CREATED, message || 'Resource created successfully', data);
        return this.status(HttpStatus.CREATED).json(response);
    };

    // Error responses
    res.sendError = function(error: any, message?: string, statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR) {
        const response = formatResponse(false, statusCode, message, undefined, error);
        return this.status(statusCode).json(response);
    };

    res.sendBadRequest = function(message?: string, error?: any) {
        const response = formatResponse(false, HttpStatus.BAD_REQUEST, message || 'Invalid request', undefined, error);
        return this.status(HttpStatus.BAD_REQUEST).json(response);
    };

    res.sendUnauthorized = function(message?: string) {
        const response = formatResponse(false, HttpStatus.UNAUTHORIZED, message || 'Authentication required');
        return this.status(HttpStatus.UNAUTHORIZED).json(response);
    };

    res.sendForbidden = function(message?: string) {
        const response = formatResponse(false, HttpStatus.FORBIDDEN, message || 'Access denied');
        return this.status(HttpStatus.FORBIDDEN).json(response);
    };

    res.sendNotFound = function(message?: string) {
        const response = formatResponse(false, HttpStatus.NOT_FOUND, message || 'Resource not found');
        return this.status(HttpStatus.NOT_FOUND).json(response);
    };

    res.sendConflict = function(message?: string, error?: any) {
        const response = formatResponse(false, HttpStatus.CONFLICT, message || 'Resource conflict', undefined, error);
        return this.status(HttpStatus.CONFLICT).json(response);
    };

    res.sendServerError = function(message?: string, error?: any) {
        const response = formatResponse(false, HttpStatus.INTERNAL_SERVER_ERROR, message || 'Internal server error', undefined, error);
        return this.status(HttpStatus.INTERNAL_SERVER_ERROR).json(response);
    };

    next();
};

// Error handling middleware (should be used last)
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('Error:', err);

    const statusCode = err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
    const message = err.message || 'An unexpected error occurred';

    res.sendError(err, message, statusCode);
};
