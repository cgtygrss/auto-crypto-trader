import { Request, Response } from 'express';
import userService from '../services/userService';
import { UserRole } from '../interfaces/users/IUser';
import asyncHandler from '../middlewares/asyncHandler';

/**
 * Helper to parse boolean query parameters.
 */
const parseBoolean = (value: any): boolean | undefined => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined;
};

class UserController {
    /**
     * Get all users with filtering and pagination
     * @route GET /api/users
     * @access Admin only
     */
    getAllUsers = asyncHandler(async (req: Request, res: Response) => {
        const result = await userService.getAllUsers({
            page: parseInt(req.query.page as string),
            limit: parseInt(req.query.limit as string),
            role: req.query.role as UserRole,
            isActive: parseBoolean(req.query.isActive),
            isEmailVerified: parseBoolean(req.query.isEmailVerified),
            search: req.query.search as string,
            sortBy: req.query.sortBy as string,
            order: req.query.order as 'asc' | 'desc'
        });
        res.sendSuccess(result, 'Users retrieved successfully');
    });

    /**
     * Create new user
     * @route POST /api/users
     * @access Admin only
     */
    createUser = asyncHandler(async (req: Request, res: Response) => {
        const { email, password, name, role } = req.body;

        if (!email || !password || !name) {
            return res.sendBadRequest('Email, password, and name are required');
        }

        if (!userService.validateEmail(email)) {
            return res.sendBadRequest('Invalid email format');
        }

        const passwordValidation = userService.validatePassword(password);
        if (!passwordValidation.valid) {
            return res.sendBadRequest(passwordValidation.message || 'Invalid password');
        }

        if (role && !Object.values(UserRole).includes(role as UserRole)) {
            return res.sendBadRequest('Invalid role. Must be: user, admin, or moderator');
        }

        const user = await userService.createUser({ email, password, name, role: role as UserRole });
        res.sendCreated(user, 'User created successfully');
    });

    /**
     * Get user by ID
     * @route GET /api/users/:id
     * @access Owner or Admin
     */
    getUserById = asyncHandler(async (req: Request, res: Response) => {
        const user = await userService.getUserById(req.params.id);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, 'User retrieved successfully');
    });

    /**
     * Update user
     * @route PUT /api/users/:id
     * @access Owner or Admin
     */
    updateUser = asyncHandler(async (req: Request, res: Response) => {
        const user = await userService.updateUser(req.params.id, req.body);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, 'User updated successfully');
    });

    /**
     * Delete user
     * @route DELETE /api/users/:id
     * @access Admin only
     */
    deleteUser = asyncHandler(async (req: Request, res: Response) => {
        const user = await userService.deleteUser(req.params.id);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess({ id: req.params.id }, 'User deleted successfully');
    });

    /**
     * Get current user profile
     * @route GET /api/users/me
     * @access Private
     */
    getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
        if (!req.user) {
            return res.sendUnauthorized('Not authenticated');
        }

        const user = await userService.getUserById(req.user.id);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, 'Profile retrieved successfully');
    });

    /**
     * Update user password
     * @route POST /api/users/change-password
     * @access Private
     */
    changePassword = asyncHandler(async (req: Request, res: Response) => {
        if (!req.user) {
            return res.sendUnauthorized('Not authenticated');
        }

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.sendBadRequest('Current password and new password are required');
        }

        const validation = userService.validatePassword(newPassword);
        if (!validation.valid) {
            return res.sendBadRequest(validation.message || 'Invalid password');
        }

        await userService.updatePassword(req.user.id, currentPassword, newPassword);
        res.sendSuccess(null, 'Password changed successfully');
    });

    /**
     * Update user email
     * @route POST /api/users/change-email
     * @access Private
     */
    changeEmail = asyncHandler(async (req: Request, res: Response) => {
        if (!req.user) {
            return res.sendUnauthorized('Not authenticated');
        }

        const { newEmail } = req.body;

        if (!newEmail) {
            return res.sendBadRequest('New email is required');
        }

        if (!userService.validateEmail(newEmail)) {
            return res.sendBadRequest('Invalid email format');
        }

        const user = await userService.updateEmail(req.user.id, newEmail);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, 'Email updated successfully. Please verify your new email.');
    });

    /**
     * Get user statistics
     * @route GET /api/users/stats
     * @access Admin only
     */
    getUserStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await userService.getUserStats();
        res.sendSuccess(stats, 'User statistics retrieved successfully');
    });

    /**
     * Search users
     * @route GET /api/users/search
     * @access Admin only
     */
    searchUsers = asyncHandler(async (req: Request, res: Response) => {
        const { q, limit } = req.query;

        if (!q) {
            return res.sendBadRequest('Search query is required');
        }

        const users = await userService.searchUsers(q as string, limit ? parseInt(limit as string) : 10);
        res.sendSuccess({ users, count: users.length }, 'Search results retrieved successfully');
    });

    /**
     * Toggle user active status
     * @route PATCH /api/users/:id/status
     * @access Admin only
     */
    toggleUserStatus = asyncHandler(async (req: Request, res: Response) => {
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            return res.sendBadRequest('isActive must be a boolean value');
        }

        const user = await userService.toggleUserStatus(req.params.id, isActive);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, `User ${isActive ? 'activated' : 'deactivated'} successfully`);
    });

    /**
     * Update user role
     * @route PATCH /api/users/:id/role
     * @access Admin only
     */
    updateUserRole = asyncHandler(async (req: Request, res: Response) => {
        const { role } = req.body;

        if (!role) {
            return res.sendBadRequest('Role is required');
        }

        const user = await userService.updateUserRole(req.params.id, role);

        if (!user) {
            return res.sendNotFound('User not found');
        }

        res.sendSuccess(user, 'User role updated successfully');
    });
}

export default new UserController();