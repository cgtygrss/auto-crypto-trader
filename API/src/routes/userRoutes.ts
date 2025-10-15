import { Router } from 'express';
import { authenticate, authorize, isOwner } from '../middlewares/authentication';
import * as userController from '../controllers/userController';

const router = Router();

/**
 * @route   GET /api/users/stats
 * @desc    Get user statistics (total, active, verified, by role)
 * @access  Admin only
 */
router.get('/stats', authenticate, authorize('admin'), userController.getUserStats);

/**
 * @route   GET /api/users/search
 * @desc    Search users by name or email
 * @access  Admin only
 */
router.get('/search', authenticate, authorize('admin'), userController.searchUsers);

/**
 * @route   GET /api/users/me
 * @desc    Get current user profile
 * @access  Private (must be before /:id route)
 */
router.get('/me', authenticate, userController.getCurrentUser);

/**
 * @route   POST /api/users/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post('/change-password', authenticate, userController.changePassword);

/**
 * @route   POST /api/users/change-email
 * @desc    Change user email
 * @access  Private
 */
router.post('/change-email', authenticate, userController.changeEmail);

/**
 * @route   GET /api/users
 * @desc    Get all users with filtering and pagination
 * @query   page, limit, role, isActive, isEmailVerified, search, sortBy, order
 * @access  Admin only
 */
router.get('/', authenticate, authorize('admin'), userController.getAllUsers);

/**
 * @route   POST /api/users
 * @desc    Create new user (Admin only)
 * @access  Admin only
 */
router.post('/', authenticate, authorize('admin'), userController.createUser);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Owner or Admin
 */
router.get('/:id', authenticate, isOwner(), userController.getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user information
 * @access  Owner or Admin
 */
router.put('/:id', authenticate, isOwner(), userController.updateUser);

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Activate or deactivate user
 * @access  Admin only
 */
router.patch('/:id/status', authenticate, authorize('admin'), userController.toggleUserStatus);

/**
 * @route   PATCH /api/users/:id/role
 * @desc    Update user role
 * @access  Admin only
 */
router.patch('/:id/role', authenticate, authorize('admin'), userController.updateUserRole);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Admin only
 */
router.delete('/:id', authenticate, authorize('admin'), userController.deleteUser);

export default router;
