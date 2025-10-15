import { Request, Response } from 'express';
import solanaService from '../services/solanaService';

/**
 * Get balance for a Solana address
 */
export const getBalance = async (req: Request, res: Response) => {
    try {
        const { address } = req.params;

        if (!solanaService.isValidAddress(address)) {
            return res.sendBadRequest('Invalid Solana address');
        }

        const balance = await solanaService.getBalance(address);
        return res.sendSuccess(balance, 'Balance retrieved successfully');
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Get account information
 */
export const getAccountInfo = async (req: Request, res: Response) => {
    try {
        const { address } = req.params;

        if (!solanaService.isValidAddress(address)) {
            return res.sendBadRequest('Invalid Solana address');
        }

        const accountInfo = await solanaService.getAccountInfo(address);
        
        if (!accountInfo) {
            return res.sendNotFound('Account not found');
        }

        return res.sendSuccess(accountInfo, 'Account info retrieved successfully');
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Get token accounts for an address
 */
export const getTokenAccounts = async (req: Request, res: Response) => {
    try {
        const { address } = req.params;

        if (!solanaService.isValidAddress(address)) {
            return res.sendBadRequest('Invalid Solana address');
        }

        const tokenAccounts = await solanaService.getTokenAccounts(address);
        return res.sendSuccess(
            { address, tokenAccounts, count: tokenAccounts.length },
            'Token accounts retrieved successfully'
        );
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Get transaction history for an address
 */
export const getTransactionHistory = async (req: Request, res: Response) => {
    try {
        const { address } = req.params;
        const limit = parseInt(req.query.limit as string) || 10;

        if (!solanaService.isValidAddress(address)) {
            return res.sendBadRequest('Invalid Solana address');
        }

        if (limit < 1 || limit > 100) {
            return res.sendBadRequest('Limit must be between 1 and 100');
        }

        const transactions = await solanaService.getTransactionHistory(address, limit);
        return res.sendSuccess(
            { address, transactions, count: transactions.length },
            'Transaction history retrieved successfully'
        );
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Get current blockchain info
 */
export const getBlockchainInfo = async (req: Request, res: Response) => {
    try {
        const [slot, version, blockhash, performanceSamples] = await Promise.all([
            solanaService.getCurrentSlot(),
            solanaService.getVersion(),
            solanaService.getRecentBlockhash(),
            solanaService.getPerformanceSamples(5)
        ]);

        const connectionInfo = solanaService.getConnectionInfo();

        return res.sendSuccess({
            network: connectionInfo.network,
            rpcEndpoint: connectionInfo.rpcEndpoint,
            currentSlot: slot,
            version,
            recentBlockhash: blockhash,
            performance: performanceSamples
        }, 'Blockchain info retrieved successfully');
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Get SOL supply information
 */
export const getSupply = async (req: Request, res: Response) => {
    try {
        const supply = await solanaService.getSupply();
        return res.sendSuccess(supply, 'Supply info retrieved successfully');
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};

/**
 * Validate Solana address
 */
export const validateAddress = async (req: Request, res: Response) => {
    try {
        const { address } = req.params;
        const isValid = solanaService.isValidAddress(address);

        return res.sendSuccess(
            { address, isValid },
            isValid ? 'Address is valid' : 'Address is invalid'
        );
    } catch (error: any) {
        return res.sendServerError(error.message, error);
    }
};
