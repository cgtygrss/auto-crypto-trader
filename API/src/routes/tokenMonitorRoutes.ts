import express from 'express';
import { authenticate } from '../middlewares/authentication';
import {
  validateTokenTransactions,
  validateWhaleWallets,
  validateTopBuyers,
  validateTopSellers
} from '../middlewares/validationHandler';

import { 
  getTokenTransactionsController,
  getWhaleWalletsController,
  getTopBuyersController,
  getTopSellersController
} from '../controllers/tokenMonitorController';

const router = express.Router();

// Get token transactions
router.get(
  '/transactions/:tokenMint',
  authenticate,
  validateTokenTransactions,
  getTokenTransactionsController
);

// Get whale wallets
router.get(
  '/whales/:tokenMint',
  authenticate,
  validateWhaleWallets,
  getWhaleWalletsController
);

// Get top buyers
router.get(
  '/top-buyers/:tokenMint',
  authenticate,
  validateTopBuyers,
  getTopBuyersController
);

// Get top sellers
router.get(
  '/top-sellers/:tokenMint',
  authenticate,
  validateTopSellers,
  getTopSellersController
);

export default router;