import { Request, Response } from 'express';
import User from '../db/users/user';

/**
 * Get all users (Admin only)
 */
export const getAllUsers = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find()
                .select('-password -refreshToken')
                .limit(limit)
                .skip(skip)
                .sort({ createdAt: -1 })
                .lean(),
            User.countDocuments()
        ]);

        res.sendSuccess({
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        }, 'Users retrieved successfully');
    } catch (error) {
        res.sendServerError('Failed to fetch users', error);
    }
};

/**
 * Get user by ID
 */
export const getUserById = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;

        const user = await User.findById(id).select('-password -refreshToken');

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User retrieved successfully');
    } catch (error) {
        res.sendServerError('Failed to fetch user', error);
    }
};

/**
 * Update user
 */
export const updateUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Prevent updating sensitive fields directly
        delete updates.password;
        delete updates.role;
        delete updates.refreshToken;

        const user = await User.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password -refreshToken');

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User updated successfully');
    } catch (error) {
        res.sendServerError('Failed to update user', error);
    }
};

/**
 * Delete user
 */
export const deleteUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess({ id }, 'User deleted successfully');
    } catch (error) {
        res.sendServerError('Failed to delete user', error);
    }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        const user = await User.findById(req.user.id).select('-password -refreshToken');

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'Profile retrieved successfully');
    } catch (error) {
        res.sendServerError('Failed to fetch profile', error);
    }
};

export default {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getCurrentUser
};