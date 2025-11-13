import { Request, Response } from 'express';
import asyncHandler from '../middlewares/asyncHandler';
import {
  getAllUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  updatePassword,
  toggleUserStatus,
  getUserStats,
  searchUsers
} from '../services/userService';

/**
 * Get all users
 * @route GET /api/users
 * @access Private (Admin)
 */
export const getAllUsersController = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, role, isActive, search, sortBy, order } = req.query;

  const options = {
    page: parseInt(page as string) || 1,
    limit: parseInt(limit as string) || 10,
    role: role as any,
    isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    search: search as string,
    sortBy: sortBy as string,
    order: order as 'asc' | 'desc'
  };

  const result = await getAllUsers(options);
  res.sendSuccess(result, 'Users retrieved successfully');
});

/**
 * Create a new user
 * @route POST /api/users
 * @access Private (Admin)
 */
export const createUserController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name, role } = req.body;

  const result = await createUser({ email, password, name, role });
  res.sendCreated(result, 'User created successfully');
});

/**
 * Get current user
 * @route GET /api/users/me
 * @access Private
 */
export const getCurrentUserController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  const user = await getUserById(req.user.id);
  res.sendSuccess(user, 'Current user retrieved successfully');
});

/**
 * Get user by ID
 * @route GET /api/users/:id
 * @access Private
 */
export const getUserByIdController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  // Check if user is accessing their own data or is admin
  if (req.user.id !== id && req.user.role !== 'admin') {
    res.sendForbidden('Not authorized to access this resource');
    return;
  }

  const user = await getUserById(id);
  res.sendSuccess(user, 'User retrieved successfully');
});

/**
 * Update user
 * @route PATCH /api/users/:id
 * @access Private
 */
export const updateUserController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  // Check if user is updating their own data or is admin
  if (req.user.id !== id && req.user.role !== 'admin') {
    res.sendForbidden('Not authorized to update this resource');
    return;
  }

  // Non-admin users cannot change role
  if (req.user.role !== 'admin' && updateData.role) {
    res.sendForbidden('Not authorized to change user role');
    return;
  }

  const user = await updateUser(id, updateData);
  res.sendSuccess(user, 'User updated successfully');
});

/**
 * Delete user
 * @route DELETE /api/users/:id
 * @access Private (Admin)
 */
export const deleteUserController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  // Prevent self-deletion
  if (req.user.id === id) {
    res.sendBadRequest('Cannot delete your own account');
    return;
  }

  await deleteUser(id);
  res.sendSuccess(null, 'User deleted successfully');
});

/**
 * Get user statistics
 * @route GET /api/users/stats
 * @access Private (Admin)
 */
export const getUserStatsController = asyncHandler(async (req: Request, res: Response) => {
  const stats = await getUserStats();
  res.sendSuccess(stats, 'User statistics retrieved successfully');
});

/**
 * Search users
 * @route GET /api/users/search
 * @access Private (Admin)
 */
export const searchUsersController = asyncHandler(async (req: Request, res: Response) => {
  const { query, limit } = req.query;

  if (!query) {
    res.sendBadRequest('Search query is required');
    return;
  }

  const users = await searchUsers(query as string, parseInt(limit as string) || 20);
  res.sendSuccess(users, 'Users search completed');
});

/**
 * Change password
 * @route PATCH /api/users/:id/password
 * @access Private
 */
export const changePasswordController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  if (!req.user) {
    res.sendUnauthorized('Not authenticated');
    return;
  }

  // Users can only change their own password
  if (req.user.id !== id) {
    res.sendForbidden('Not authorized to change this password');
    return;
  }

  await updatePassword(id, currentPassword, newPassword);
  res.sendSuccess(null, 'Password changed successfully');
});

/**
 * Toggle user status
 * @route PATCH /api/users/:id/status
 * @access Private (Admin)
 */
export const toggleUserStatusController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await getUserById(id);
  const updatedUser = await toggleUserStatus(id, !user.isActive);

  res.sendSuccess(updatedUser, 'User status toggled successfully');
});

/**
 * Update user role
 * @route PATCH /api/users/:id/role
 * @access Private (Admin)
 */
export const updateUserRoleController = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || !['user', 'moderator', 'admin'].includes(role)) {
    res.sendBadRequest('Valid role is required (user, moderator, admin)');
    return;
  }

  const updatedUser = await updateUser(id, { role });
  res.sendSuccess(updatedUser, 'User role updated successfully');
});