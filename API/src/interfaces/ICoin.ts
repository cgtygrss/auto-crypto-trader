import { Document } from 'mongoose';

/**
 * Base Coin Interface
 * This is the base interface for all cryptocurrency coins/accounts
 */
export interface ICoin extends Document {
    address: string; // The public address/key of the coin account
    coinType: string; // Type of coin (e.g., 'solana', 'ethereum', 'bitcoin')
    object: any; // Coin-specific data (stored as object)
    createdAt?: Date; // Timestamp added by mongoose
    updatedAt?: Date; // Timestamp added by mongoose
}