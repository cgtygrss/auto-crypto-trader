import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcrypt';
import { IUser, UserRole } from '../../interfaces/users/IUser';
import { generateToken, generateAccessToken, generateRefreshToken } from '../../middlewares/authentication';

const userSchema = new Schema<IUser>({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    name: {
        type: String,
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    role: {
        type: String,
        enum: Object.values(UserRole),
        default: UserRole.USER
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    lastLogin: {
        type: Date
    },
    refreshToken: {
        type: String,
        select: false
    },
    resetPasswordToken: {
        type: String,
        select: false
    },
    resetPasswordExpires: {
        type: Date,
        select: false
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function(doc, ret) {
            delete ret.password;
            delete ret.refreshToken;
            delete ret.resetPasswordToken;
            delete ret.resetPasswordExpires;
            delete ret.__v;
            return ret;
        }
    }
});

// Indexes for performance (email index is already created by unique: true)
// userSchema.index({ email: 1 }); // REMOVED: Duplicate - email already has unique: true
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: any) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        return false;
    }
};

// Method to generate auth token (legacy - for backward compatibility)
userSchema.methods.generateAuthToken = function(): string {
    return generateToken({
        id: this._id.toString(),
        email: this.email,
        role: this.role
    });
};

// Method to generate access token
userSchema.methods.generateAccessToken = function(): string {
    return generateAccessToken({
        id: this._id.toString(),
        email: this.email,
        role: this.role
    });
};

// Method to generate refresh token
userSchema.methods.generateRefreshToken = function(): string {
    return generateRefreshToken({
        id: this._id.toString(),
        email: this.email
    });
};

// Method to generate both tokens
userSchema.methods.generateTokens = function(): { accessToken: string; refreshToken: string } {
    const accessToken = this.generateAccessToken();
    const refreshToken = this.generateRefreshToken();
    return { accessToken, refreshToken };
};

// Static method to find by credentials
userSchema.statics.findByCredentials = async function(email: string, password: string) {
    const user = await this.findOne({ email, isActive: true }).select('+password');
    
    if (!user) {
        throw new Error('Invalid credentials');
    }

    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
        throw new Error('Invalid credentials');
    }

    return user;
};

const User = mongoose.model<IUser>('User', userSchema, "users");

export default User;
