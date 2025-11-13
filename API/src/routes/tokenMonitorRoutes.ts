import { Router } from 'express';
import { authenticate } from '../middlewares/authentication';
import {
  getTokenTransactionsController,
  getWhaleWalletsController,
  getTopBuyersController,
  getTopSellersController
} from '../controllers/tokenMonitorController';

const router = Router();

// All routes should use authentication
router.use(authenticate);

// Define all routes with :tokenMint parameter
router.get('/transactions/:tokenMint', getTokenTransactionsController);
router.get('/whales/:tokenMint', getWhaleWalletsController);
router.get('/top-buyers/:tokenMint', getTopBuyersController);
router.get('/top-sellers/:tokenMint', getTopSellersController);

export default router;