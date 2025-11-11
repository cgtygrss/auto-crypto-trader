import mongoose, { Schema } from 'mongoose';
import { ICoin } from '../interfaces/ICoin';

/**
 * Base Coin Schema
 * This is the generic schema that all coin types will use
 */
const coinSchema = new Schema<ICoin>({
    address: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    coinType: {
        type: String,
        required: true,
        index: true,
        enum: ['solana', 'ethereum', 'bitcoin'] // Add more coin types as needed
    },
    object: {
        type: Schema.Types.Mixed, // Flexible object to store coin-specific data
        required: true
    }
}, {
    timestamps: true,
    collection: 'coins', // All coins stored in same collection
    discriminatorKey: 'coinType' // Use coinType for model discrimination
});

// Compound index for efficient queries
coinSchema.index({ address: 1, coinType: 1 }, { unique: true });

const Coin = mongoose.model<ICoin>('Coin', coinSchema);

export default Coin;
