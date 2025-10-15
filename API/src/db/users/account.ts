import mongoose, { Document, Schema } from 'mongoose';
import { IAccount } from '../../interfaces/users/IAccount';

const accountSchema = new Schema<IAccount>({
    lamports: { 
        type: Number, 
        required: true,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: 'Lamports must be an integer'
        }
    },
    data: { 
        type: Buffer, 
        required: true,
        default: Buffer.alloc(0)
    },
    owner: { 
        type: String, 
        required: true,
        validate: {
            validator: (v: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v),
            message: 'owner must be a valid base58 Pubkey'
        }
    },
    executable: { 
        type: Boolean, 
        required: true,
        default: false
    },
    rent_epoch: { 
        type: Number, 
        required: true,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: 'rent_epoch must be an integer'
        }
    }
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// Create indexes for common queries
accountSchema.index({ owner: 1 });
accountSchema.index({ executable: 1 });
accountSchema.index({ rent_epoch: 1 });

const Account = mongoose.model<IAccount>('Account', accountSchema, "accounts");

export default Account;
