import express from 'express';
import { authenticate, authorize } from '../middlewares/authentication';
import {
  validateUserRegistration,
  validateUserUpdate,
  validateUserId,
  validateUserQuery,
  validatePasswordChange
} from '../middlewares/validationHandler';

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

const router = express.Router();

// Public/General routes
router.get('/me', authenticate, getCurrentUserController);
router.get('/stats', authenticate, authorize('admin'), getUserStatsController);
router.get('/search', authenticate, authorize('admin'), searchUsersController);

// CRUD routes
router.get('/', authenticate, authorize('admin'), validateUserQuery, getAllUsersController);
router.post('/', authenticate, authorize('admin'), validateUserRegistration, createUserController);
router.get('/:id', authenticate, validateUserId, getUserByIdController);
router.patch('/:id', authenticate, validateUserId, validateUserUpdate, updateUserController);
router.delete('/:id', authenticate, authorize('admin'), validateUserId, deleteUserController);

// Special operations
router.patch('/:id/password', authenticate, validateUserId, validatePasswordChange, changePasswordController);
router.patch('/:id/status', authenticate, authorize('admin'), validateUserId, toggleUserStatusController);
router.patch('/:id/role', authenticate, authorize('admin'), validateUserId, updateUserRoleController);

export default router;