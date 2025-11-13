import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/authentication';
import {
  getAllUsersController,
  createUserController,
  getCurrentUserController,
  getUserByIdController,
  updateUserController,
  deleteUserController,
  getUserStatsController,
  searchUsersController,
  changePasswordController,
  toggleUserStatusController,
  updateUserRoleController
} from '../controllers/userController';

const router = Router();

// IMPORTANT: Define specific routes BEFORE parameterized routes
router.get('/me', authenticate, getCurrentUserController);
router.get('/stats', authenticate, authorize('admin'), getUserStatsController);
router.get('/search', authenticate, authorize('admin'), searchUsersController);

// General routes with query parameters
router.get('/', authenticate, authorize('admin'), getAllUsersController);
router.post('/', authenticate, authorize('admin'), createUserController);

// Parameterized routes LAST
router.get('/:id', authenticate, getUserByIdController);
router.patch('/:id', authenticate, updateUserController);
router.delete('/:id', authenticate, authorize('admin'), deleteUserController);
router.patch('/:id/password', authenticate, changePasswordController);
router.patch('/:id/status', authenticate, authorize('admin'), toggleUserStatusController);
router.patch('/:id/role', authenticate, authorize('admin'), updateUserRoleController);

export default router;