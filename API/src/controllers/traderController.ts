import { Request, Response } from 'express';
import { TraderService } from '../services/traderService';

const traderService = new TraderService();

export const getProfitableTraders = async (req: Request, res: Response) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
        const traders = await traderService.getProfitableTraders(limit);

        res.json({
            success: true,
            count: traders.length,
            data: traders
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
