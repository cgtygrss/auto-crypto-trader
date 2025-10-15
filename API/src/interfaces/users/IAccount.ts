import { Document } from 'mongoose';

/**
 * Solana Account Interface
 * Based on solana_sdk::account::Account struct
 */
export interface IAccount extends Document {
    lamports: number; // u64 - SOL balance in lamports (1 SOL = 1e9 lamports)
    data: Buffer; // Vec<u8> - Account data storage
    owner: string; // Pubkey - Program that owns this account
    executable: boolean; // Whether account contains executable code
    rent_epoch: number; // Epoch when account will next owe rent
    createdAt?: Date; // Timestamp added by mongoose
    updatedAt?: Date; // Timestamp added by mongoose
}

/**
 * Account creation input (without mongoose Document fields)
 */
export interface IAccountInput {
    lamports: number;
    data?: Buffer;
    owner: string;
    executable?: boolean;
    rent_epoch: number;
}