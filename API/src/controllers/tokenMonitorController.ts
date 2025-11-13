import { Request, Response } from 'express';
import asyncHandler from '../middlewares/asyncHandler';
import {
  getTokenTransactions,
  getWhaleWallets,
  getTopBuyers,
  getTopSellers
} from '../services/tokenMonitorService';

export const getTokenTransactionsController = asyncHandler(async (req: Request, res: Response) => {
  const { tokenMint } = req.params;
  const limit = parseInt(req.query.limit as string) || 100;
  
  const transactions = await getTokenTransactions(tokenMint, limit);
  
  res.sendSuccess({
    tokenMint,
    count: transactions.length,
    transactions
  }, 'Token transactions retrieved successfully');
});

export const getWhaleWalletsController = asyncHandler(async (req: Request, res: Response) => {
  const { tokenMint } = req.params;
  const minAmount = parseFloat(req.query.minAmount as string) || 1000;
  const limit = parseInt(req.query.limit as string) || 1000;
  
  const whales = await getWhaleWallets(tokenMint, minAmount, limit);
  
  res.sendSuccess({
    tokenMint,
    minAmount,
    count: whales.length,
    whales
  }, 'Whale wallets retrieved successfully');
});

export const getTopBuyersController = asyncHandler(async (req: Request, res: Response) => {
  const { tokenMint } = req.params;
  const limit = parseInt(req.query.limit as string) || 20;
  
  const buyers = await getTopBuyers(tokenMint, limit);
  
  res.sendSuccess({
    tokenMint,
    count: buyers.length,
    buyers
  }, 'Top buyers retrieved successfully');
});

export const getTopSellersController = asyncHandler(async (req: Request, res: Response) => {
  const { tokenMint } = req.params;
  const limit = parseInt(req.query.limit as string) || 20;
  
  const sellers = await getTopSellers(tokenMint, limit);
  
  res.sendSuccess({
    tokenMint,
    count: sellers.length,
    sellers
  }, 'Top sellers retrieved successfully');
});