import { Request, Response, NextFunction } from 'express';
import solanaService from '../services/solanaService';
import asyncHandler from '../middlewares/asyncHandler';

class SolanaController {
    /**
     * Middleware to validate Solana address from req.params
     */
    validateAddressParam = (req: Request, res: Response, next: NextFunction) => {
        if (!solanaService.isValidAddress(req.params.address)) {
            return res.sendBadRequest('Invalid Solana address');
        }
        next();
    };

    /**
     * Get balance for a Solana address
     */
    getBalance = asyncHandler(async (req: Request, res: Response) => {
        const { address } = req.params;
        const balance = await solanaService.getBalance(address);
        res.sendSuccess(balance, 'Balance retrieved successfully');
    });

    /**
     * Get account information
     */
    getAccountInfo = asyncHandler(async (req: Request, res: Response) => {
        const { address } = req.params;
        const accountInfo = await solanaService.getAccountInfo(address);
        
        if (!accountInfo) {
            return res.sendNotFound('Account not found');
        }

        res.sendSuccess(accountInfo, 'Account info retrieved successfully');
    });

    /**
     * Get token accounts for an address
     */
    getTokenAccounts = asyncHandler(async (req: Request, res: Response) => {
        const { address } = req.params;
        const tokenAccounts = await solanaService.getTokenAccounts(address);
        res.sendSuccess(
            { address, tokenAccounts, count: tokenAccounts.length },
            'Token accounts retrieved successfully'
        );
    });

    /**
     * Get transaction history for an address
     */
    getTransactionHistory = asyncHandler(async (req: Request, res: Response) => {
        const { address } = req.params;
        const limit = parseInt(req.query.limit as string) || 10;

        if (limit < 1 || limit > 100) {
            return res.sendBadRequest('Limit must be between 1 and 100');
        }

        const transactions = await solanaService.getTransactionHistory(address, limit);
        res.sendSuccess(
            { address, transactions, count: transactions.length },
            'Transaction history retrieved successfully'
        );
    });

    /**
     * Get current blockchain info
     */
    getBlockchainInfo = asyncHandler(async (req: Request, res: Response) => {
        const [slot, version, blockhash, performanceSamples] = await Promise.all([
            solanaService.getCurrentSlot(),
            solanaService.getVersion(),
            solanaService.getRecentBlockhash(),
            solanaService.getPerformanceSamples(5)
        ]);

        const connectionInfo = solanaService.getConnectionInfo();

        res.sendSuccess({
            network: connectionInfo.network,
            rpcEndpoint: connectionInfo.rpcEndpoint,
            currentSlot: slot,
            version,
            recentBlockhash: blockhash,
            performance: performanceSamples
        }, 'Blockchain info retrieved successfully');
    });

    /**
     * Get SOL supply information
     */
    getSupply = asyncHandler(async (req: Request, res: Response) => {
        const supply = await solanaService.getSupply();
        res.sendSuccess(supply, 'Supply info retrieved successfully');
    });

    /**
     * Validate Solana address
     */
    validateAddress = asyncHandler(async (req: Request, res: Response) => {
        const { address } = req.params;
        const isValid = solanaService.isValidAddress(address);

        res.sendSuccess(
            { address, isValid },
            isValid ? 'Address is valid' : 'Address is invalid'
        );
    });
}

export default new SolanaController();
