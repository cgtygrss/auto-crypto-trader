import { Router } from 'express';
import { authenticate } from '../middlewares/authentication';
import {
    getBalance,
    getAccountInfo,
    getTokenAccounts,
    getTransactionHistory,
    getBlockchainInfo,
    getSupply,
    validateAddress
} from '../controllers/solanaController';

const router = Router();

/**
 * @route   GET /api/solana/blockchain
 * @desc    Get current blockchain information (slot, version, blockhash, performance)
 * @access  Public
 */
router.get('/blockchain', getBlockchainInfo);

/**
 * @route   GET /api/solana/supply
 * @desc    Get SOL supply information (total, circulating, non-circulating)
 * @access  Public
 */
router.get('/supply', getSupply);

/**
 * @route   GET /api/solana/validate/:address
 * @desc    Validate if an address is a valid Solana public key
 * @access  Public
 */
router.get('/validate/:address', validateAddress);

/**
 * @route   GET /api/solana/balance/:address
 * @desc    Get balance for a Solana address (in lamports and SOL)
 * @access  Private
 */
router.get('/balance/:address', authenticate, getBalance);

/**
 * @route   GET /api/solana/account/:address
 * @desc    Get detailed account information
 * @access  Private
 */
router.get('/account/:address', authenticate, getAccountInfo);

/**
 * @route   GET /api/solana/tokens/:address
 * @desc    Get all token accounts owned by an address
 * @access  Private
 */
router.get('/tokens/:address', authenticate, getTokenAccounts);

/**
 * @route   GET /api/solana/transactions/:address
 * @desc    Get transaction history for an address (query: ?limit=10)
 * @access  Private
 */
router.get('/transactions/:address', authenticate, getTransactionHistory);

export default router;
