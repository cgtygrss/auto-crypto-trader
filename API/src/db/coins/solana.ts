import { Schema } from 'mongoose';
import { ISolana } from '../../interfaces/coins/ISolana';
import Coin from '../coin';

/**
 * Solana Schema - Extends base Coin model using discriminator pattern
 * Stores Solana-specific data in the 'object' field
 */

// Validation function for Solana addresses
const isSolanaAddress = (v: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v);

// Create Solana discriminator with additional validations
const Solana = Coin.discriminator<ISolana>('solana', new Schema({
    address: {
        validate: {
            validator: isSolanaAddress,
            message: 'address must be a valid base58 Solana public key'
        }
    },
    object: {
        type: {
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
                    validator: isSolanaAddress,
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
        },
        required: true
    }
}));

// Create Solana-specific indexes
Solana.schema.index({ 'object.owner': 1 });
Solana.schema.index({ 'object.executable': 1 });
Solana.schema.index({ 'object.rent_epoch': 1 });
Solana.schema.index({ 'object.lamports': -1 }); // For sorting by balance

export default Solana;
