import { Request, Response, NextFunction } from 'express';

type AsyncFunction = (req: Request, res: Response, next: NextFunction) => Promise<any>;

/**
 * Wraps an asynchronous route handler to catch any thrown errors
 * and pass them to the Express error handling middleware.
 * @param fn The async route handler function.
 * @returns A new function that can be used as Express middleware.
 */
const asyncHandler = (fn: AsyncFunction) => (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;