import { Request, Response } from 'express';
import userService from '../services/userService';
import { UserRole } from '../interfaces/users/IUser';

/**
 * Get all users with filtering and pagination
 * @route GET /api/users
 * @access Admin only
 */
export const getAllUsers = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const result = await userService.getAllUsers({
            page: parseInt(req.query.page as string),
            limit: parseInt(req.query.limit as string),
            role: req.query.role as UserRole,
            isActive: req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined,
            isEmailVerified: req.query.isEmailVerified === 'true' ? true : req.query.isEmailVerified === 'false' ? false : undefined,
            search: req.query.search as string,
            sortBy: req.query.sortBy as string,
            order: req.query.order as 'asc' | 'desc'
        });

        res.sendSuccess(result, 'Users retrieved successfully');
    } catch (error: any) {
        res.sendServerError(error.message || 'Failed to fetch users', error);
    }
};

/**
 * Create new user
 * @route POST /api/users
 * @access Admin only
 */
export const createUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { email, password, name, role } = req.body;

        // Validate required fields
        if (!email || !password || !name) {
            res.sendBadRequest('Email, password, and name are required');
            return;
        }

        // Validate email format
        if (!userService.validateEmail(email)) {
            res.sendBadRequest('Invalid email format');
            return;
        }

        // Validate password strength
        const passwordValidation = userService.validatePassword(password);
        if (!passwordValidation.valid) {
            res.sendBadRequest(passwordValidation.message || 'Invalid password');
            return;
        }

        // Validate role if provided
        if (role && !Object.values(UserRole).includes(role as UserRole)) {
            res.sendBadRequest('Invalid role. Must be: user, admin, or moderator');
            return;
        }

        const user = await userService.createUser({
            email,
            password,
            name,
            role: role as UserRole
        });

        res.sendCreated(user, 'User created successfully');
    } catch (error: any) {
        if (error.message === 'User with this email already exists') {
            res.sendConflict(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to create user', error);
    }
};

/**
 * Get user by ID
 * @route GET /api/users/:id
 * @access Owner or Admin
 */
export const getUserById = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;

        const user = await userService.getUserById(id);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User retrieved successfully');
    } catch (error: any) {
        if (error.message === 'Invalid user ID format') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to fetch user', error);
    }
};

/**
 * Update user
 * @route PUT /api/users/:id
 * @access Owner or Admin
 */
export const updateUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const user = await userService.updateUser(id, updates);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User updated successfully');
    } catch (error: any) {
        if (error.message === 'Invalid user ID format') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to update user', error);
    }
};

/**
 * Delete user
 * @route DELETE /api/users/:id
 * @access Admin only
 */
export const deleteUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;

        const user = await userService.deleteUser(id);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess({ id }, 'User deleted successfully');
    } catch (error: any) {
        if (error.message === 'Invalid user ID format') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to delete user', error);
    }
};

/**
 * Get current user profile
 * @route GET /api/users/me
 * @access Private
 */
export const getCurrentUser = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        const user = await userService.getUserById(req.user.id);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'Profile retrieved successfully');
    } catch (error: any) {
        res.sendServerError(error.message || 'Failed to fetch profile', error);
    }
};

/**
 * Update user password
 * @route POST /api/users/change-password
 * @access Private
 */
export const changePassword = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            res.sendBadRequest('Current password and new password are required');
            return;
        }

        // Validate password strength
        const validation = userService.validatePassword(newPassword);
        if (!validation.valid) {
            res.sendBadRequest(validation.message || 'Invalid password');
            return;
        }

        await userService.updatePassword(req.user.id, currentPassword, newPassword);

        res.sendSuccess(null, 'Password changed successfully');
    } catch (error: any) {
        if (error.message === 'Current password is incorrect') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to change password', error);
    }
};

/**
 * Update user email
 * @route POST /api/users/change-email
 * @access Private
 */
export const changeEmail = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        if (!req.user) {
            res.sendUnauthorized('Not authenticated');
            return;
        }

        const { newEmail } = req.body;

        if (!newEmail) {
            res.sendBadRequest('New email is required');
            return;
        }

        // Validate email format
        if (!userService.validateEmail(newEmail)) {
            res.sendBadRequest('Invalid email format');
            return;
        }

        const user = await userService.updateEmail(req.user.id, newEmail);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'Email updated successfully. Please verify your new email.');
    } catch (error: any) {
        if (error.message === 'Email is already in use') {
            res.sendConflict(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to update email', error);
    }
};

/**
 * Get user statistics
 * @route GET /api/users/stats
 * @access Admin only
 */
export const getUserStats = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const stats = await userService.getUserStats();
        res.sendSuccess(stats, 'User statistics retrieved successfully');
    } catch (error: any) {
        res.sendServerError(error.message || 'Failed to fetch statistics', error);
    }
};

/**
 * Search users
 * @route GET /api/users/search
 * @access Admin only
 */
export const searchUsers = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { q, limit } = req.query;

        if (!q) {
            res.sendBadRequest('Search query is required');
            return;
        }

        const users = await userService.searchUsers(
            q as string,
            limit ? parseInt(limit as string) : 10
        );

        res.sendSuccess({ users, count: users.length }, 'Search results retrieved successfully');
    } catch (error: any) {
        res.sendServerError(error.message || 'Failed to search users', error);
    }
};

/**
 * Toggle user active status
 * @route PATCH /api/users/:id/status
 * @access Admin only
 */
export const toggleUserStatus = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            res.sendBadRequest('isActive must be a boolean value');
            return;
        }

        const user = await userService.toggleUserStatus(id, isActive);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, `User ${isActive ? 'activated' : 'deactivated'} successfully`);
    } catch (error: any) {
        if (error.message === 'Invalid user ID format') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to update user status', error);
    }
};

/**
 * Update user role
 * @route PATCH /api/users/:id/role
 * @access Admin only
 */
export const updateUserRole = async (req: Request, res: Response): Promise<Response | void> => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!role) {
            res.sendBadRequest('Role is required');
            return;
        }

        const user = await userService.updateUserRole(id, role);

        if (!user) {
            res.sendNotFound('User not found');
            return;
        }

        res.sendSuccess(user, 'User role updated successfully');
    } catch (error: any) {
        if (error.message === 'Invalid user ID format' || error.message === 'Invalid role') {
            res.sendBadRequest(error.message);
            return;
        }
        res.sendServerError(error.message || 'Failed to update user role', error);
    }
};

export default {
    getAllUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
    getCurrentUser,
    changePassword,
    changeEmail,
    getUserStats,
    searchUsers,
    toggleUserStatus,
    updateUserRole
};