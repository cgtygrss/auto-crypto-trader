import { Document, Types } from 'mongoose';

/**
 * User roles enum
 */
export enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
    MODERATOR = 'moderator'
}

/**
 * User Interface
 */
export interface IUser extends Document {
    _id: Types.ObjectId;
    email: string;
    password: string; // Hashed password
    name: string;
    role: UserRole;
    isActive: boolean;
    isEmailVerified: boolean;
    emailVerificationToken?: string;
    emailVerificationExpires?: Date;
    passwordResetToken?: string;
    passwordResetExpires?: Date;
    refreshToken?: string;
    tokenVersion: number; // Add this field
    lastLogin?: Date;
    createdAt: Date;
    updatedAt: Date;
    
    // Methods
    comparePassword(candidatePassword: string): Promise<boolean>;
    generateTokens(): { accessToken: string; refreshToken: string };
}

/**
 * User creation input (without sensitive fields)
 */
export interface IUserInput {
    email: string;
    password: string;
    name?: string;
    role?: UserRole;
}

/**
 * Public user data (safe to send to client)
 */
export interface IUserPublic {
    id: string;
    email: string;
    name?: string;
    role: UserRole;
    isActive: boolean;
    isEmailVerified: boolean;
    lastLogin?: Date;
    createdAt?: Date;
}
