import { Request, Response } from 'express';
import {
  getTokenTransactions,
  getWhaleWallets,
  getTopBuyers,
  getTopSellers
} from '../services/tokenMonitorService';

export const getTokenTransactionsController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tokenMint } = req.params;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const transactions = await getTokenTransactions(tokenMint, limit);
    
    res.status(200).json({
      success: true,
      message: 'Token transactions retrieved successfully',
      data: {
        tokenMint,
        count: transactions.length,
        transactions
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get token transactions',
      error: error.message
    });
  }
};

export const getWhaleWalletsController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tokenMint } = req.params;
    const minAmount = parseFloat(req.query.minAmount as string) || 1000;
    const limit = parseInt(req.query.limit as string) || 1000;
    
    const whales = await getWhaleWallets(tokenMint, minAmount, limit);
    
    res.status(200).json({
      success: true,
      message: 'Whale wallets retrieved successfully',
      data: {
        tokenMint,
        minAmount,
        count: whales.length,
        whales
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get whale wallets',
      error: error.message
    });
  }
};

export const getTopBuyersController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tokenMint } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const buyers = await getTopBuyers(tokenMint, limit);
    
    res.status(200).json({
      success: true,
      message: 'Top buyers retrieved successfully',
      data: {
        tokenMint,
        count: buyers.length,
        buyers
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get top buyers',
      error: error.message
    });
  }
};

export const getTopSellersController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tokenMint } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const sellers = await getTopSellers(tokenMint, limit);
    
    res.status(200).json({
      success: true,
      message: 'Top sellers retrieved successfully',
      data: {
        tokenMint,
        count: sellers.length,
        sellers
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get top sellers',
      error: error.message
    });
  }
};