import { Router } from 'express';
import { authenticate, authorize, isOwner } from '../middlewares/authentication';
import * as userController from '../controllers/userController';

const router = Router();

// GET /api/users - Get all users (Admin only)
router.get('/', authenticate, authorize('admin'), userController.getAllUsers);

// GET /api/users/me - Get current user profile (must be before /:id route)
router.get('/me', authenticate, userController.getCurrentUser);

// GET /api/users/:id - Get user by ID (Authenticated users, owner or admin)
router.get('/:id', authenticate, isOwner(), userController.getUserById);

// PUT /api/users/:id - Update user (Owner or Admin)
router.put('/:id', authenticate, isOwner(), userController.updateUser);

// DELETE /api/users/:id - Delete user (Admin only)
router.delete('/:id', authenticate, authorize('admin'), userController.deleteUser);

export default router;
