import { ICoin } from '../ICoin';


/**
 * Solana-specific account data structure
 */
export interface ISolanaData {
    lamports: number; // u64 - SOL balance in lamports (1 SOL = 1e9 lamports)
    data: Buffer; // Vec<u8> - Account data storage
    owner: string; // Pubkey - Program that owns this account
    executable: boolean; // Whether account contains executable code
    rent_epoch: number; // Epoch when account will next owe rent
}

/**
 * Solana Account Interface
 * Extends ICoin with typed object field for Solana-specific data
 */
export interface ISolana extends ICoin {
    coinType: 'solana'; // Literal type for Solana
    object: ISolanaData; // Solana-specific account data
}