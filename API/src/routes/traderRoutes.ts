import express from 'express';
import { getProfitableTraders } from '../controllers/traderController';
import { authenticate } from '../middlewares/authentication';

const router = express.Router();

// Protect the route if needed, or leave public. Assuming protected for now as per other sensitive routes.
router.get('/profitable', authenticate, getProfitableTraders);

export default router;
