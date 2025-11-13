import User from '../db/users/user';
import { IUser, UserRole } from '../interfaces/users/IUser';
import { FilterQuery } from 'mongoose';

/**
 * Validate if string is valid MongoDB ObjectId
 */
const isValidObjectId = (id: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * Get all users with filtering, sorting, and pagination
 */
export const getAllUsers = async (options: {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  isEmailVerified?: boolean;
  search?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}) => {
  // Pagination with safe defaults and limits
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(100, Math.max(1, options.limit || 10));
  const skip = (page - 1) * limit;

  // Build filter query
  const filter: FilterQuery<IUser> = {};

  // Filter by role
  if (options.role && Object.values(UserRole).includes(options.role)) {
    filter.role = options.role;
  }

  // Filter by active status
  if (options.isActive !== undefined) {
    filter.isActive = options.isActive;
  }

  // Filter by email verification
  if (options.isEmailVerified !== undefined) {
    filter.isEmailVerified = options.isEmailVerified;
  }

  // Search by name or email
  if (options.search) {
    const searchRegex = new RegExp(options.search, 'i');
    filter.$or = [
      { name: searchRegex },
      { email: searchRegex }
    ];
  }

  // Sorting
  const sortField = options.sortBy || 'createdAt';
  const sortOrder = options.order === 'asc' ? 1 : -1;
  const sort: any = { [sortField]: sortOrder };

  // Execute parallel queries for performance
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password -refreshToken')
      .limit(limit)
      .skip(skip)
      .sort(sort)
      .lean()
      .exec(),
    User.countDocuments(filter)
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page < Math.ceil(total / limit)
    },
    filters: {
      role: options.role,
      isActive: options.isActive,
      isEmailVerified: options.isEmailVerified,
      search: options.search
    }
  };
};

/**
 * Get user by ID
 */
export const getUserById = async (userId: string) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  const user = await User.findById(userId)
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Get user by email
 */
export const getUserByEmail = async (email: string) => {
  const user = await User.findOne({ email })
    .select('-password -refreshToken')
    .lean()
    .exec();

  return user;
};

/**
 * Create new user
 */
export const createUser = async (userData: {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
}) => {
  // Check if user already exists
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Create user
  const user = new User({
    email: userData.email,
    password: userData.password,
    name: userData.name,
    role: userData.role || UserRole.USER
  });

  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;
  delete userObject.refreshToken;

  return userObject;
};

/**
 * Update user by ID
 */
export const updateUser = async (userId: string, updates: Partial<IUser>) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  // Prevent updating sensitive fields
  const sanitizedUpdates = { ...updates };
  delete sanitizedUpdates.password;
  delete sanitizedUpdates.refreshToken;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: sanitizedUpdates },
    { new: true, runValidators: true }
  )
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Delete user by ID
 */
export const deleteUser = async (userId: string) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  const user = await User.findByIdAndDelete(userId)
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Update user password
 */
export const updatePassword = async (userId: string, currentPassword: string, newPassword: string) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  // Get user with password
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new Error('User not found');
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);
  if (!isPasswordValid) {
    throw new Error('Current password is incorrect');
  }

  // Update password (will be hashed by pre-save hook)
  user.password = newPassword;
  await user.save();

  return true;
};

/**
 * Update user email
 */
export const updateEmail = async (userId: string, newEmail: string) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  // Check if email is already in use
  const existingUser = await User.findOne({ email: newEmail });
  if (existingUser && existingUser._id.toString() !== userId) {
    throw new Error('Email is already in use');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { 
      $set: { 
        email: newEmail,
        isEmailVerified: false // Reset verification status
      } 
    },
    { new: true, runValidators: true }
  )
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Activate or deactivate user
 */
export const toggleUserStatus = async (userId: string, isActive: boolean) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { new: true }
  )
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Update user role
 */
export const updateUserRole = async (userId: string, role: UserRole) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID format');
  }

  if (!Object.values(UserRole).includes(role)) {
    throw new Error('Invalid role');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { role } },
    { new: true }
  )
    .select('-password -refreshToken')
    .lean()
    .exec();

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Get user statistics
 */
export const getUserStats = async () => {
  const stats = await User.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: {
          $sum: { $cond: ['$isActive', 1, 0] }
        },
        verified: {
          $sum: { $cond: ['$isEmailVerified', 1, 0] }
        },
        admins: {
          $sum: { $cond: [{ $eq: ['$role', UserRole.ADMIN] }, 1, 0] }
        },
        moderators: {
          $sum: { $cond: [{ $eq: ['$role', UserRole.MODERATOR] }, 1, 0] }
        },
        users: {
          $sum: { $cond: [{ $eq: ['$role', UserRole.USER] }, 1, 0] }
        }
      }
    }
  ]);

  return stats[0] || {
    total: 0,
    active: 0,
    verified: 0,
    admins: 0,
    moderators: 0,
    users: 0
  };
};

/**
 * Search users by query
 */
export const searchUsers = async (query: string, limit: number = 10) => {
  const searchRegex = new RegExp(query, 'i');
  
  const users = await User.find({
    $or: [
      { name: searchRegex },
      { email: searchRegex }
    ]
  })
    .select('-password -refreshToken')
    .limit(limit)
    .lean()
    .exec();

  return users;
};

/**
 * Get recently registered users
 */
export const getRecentUsers = async (limit: number = 10) => {
  const users = await User.find()
    .select('-password -refreshToken')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
    .exec();

  return users;
};

/**
 * Count users by role
 */
export const countUsersByRole = async () => {
  const counts = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  return counts.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {} as Record<string, number>);
};

/**
 * Update user name
 */
export const updateName = async (userId: string, newName: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  user.name = newName;
  await user.save();

  return {
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified
  };
};

/**
 * Update current user profile (name, email, password)
 */
export const updateUserProfile = async (
  userId: string,
  updates: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }
) => {
  // If password is being updated, we need to select +password
  const selectPassword = updates.newPassword ? '+password' : '';
  const user = await User.findById(userId).select(selectPassword);

  if (!user) {
    throw new Error('User not found');
  }

  let emailChanged = false;
  let passwordChanged = false;

  // Update name if provided
  if (updates.name !== undefined) {
    user.name = updates.name.trim();
  }

  // Update email if provided
  if (updates.email !== undefined) {
    // Check if email is already taken by another user
    const existingUser = await User.findOne({ 
      email: updates.email,
      _id: { $ne: userId }
    });

    if (existingUser) {
      throw new Error('Email already in use');
    }

    user.email = updates.email;
    user.isEmailVerified = false; // Require re-verification
    emailChanged = true;
  }

  // Update password if provided
  if (updates.newPassword && updates.currentPassword) {
    // Verify current password
    const isPasswordValid = await user.comparePassword(updates.currentPassword);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    user.password = updates.newPassword; // Will be hashed by pre-save hook
    
    // Clear refresh token to force logout
    user.refreshToken = undefined;
    passwordChanged = true;
  }

  await user.save();

  return {
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    passwordChanged, // Flag to indicate password was changed
    message: emailChanged 
      ? 'Profile updated. Please verify your new email.' 
      : passwordChanged 
        ? 'Password updated successfully. Please login again.'
        : undefined
  };
};