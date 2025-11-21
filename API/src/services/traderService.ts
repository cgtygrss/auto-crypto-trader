import { Trader } from '../interfaces/trader';
import { getWhaleWallets } from './tokenMonitorService';

// Hardcoded list of popular tokens to scan for whales
const TARGET_TOKENS = [
    "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", // BONK
    "JUPyiwrYJFskUPiHa7hkeR8VUtkTrVMnCsQXk5mYgz5", // JUP
    "So11111111111111111111111111111111111111112"  // SOL (Wrapped)
];

export class TraderService {

    /**
     * Discovers "profitable" traders by finding whales on popular tokens.
     * This is a heuristic approach since we don't have full historical PnL data.
     */
    async getProfitableTraders(limit: number = 100): Promise<Trader[]> {
        const allTraders = new Map<string, Trader>();

        for (const token of TARGET_TOKENS) {
            try {
                // Get whales for this token
                // Using a lower threshold to find more active traders
                const whales = await getWhaleWallets(token, 1000, 50);

                for (const whale of whales) {
                    if (!allTraders.has(whale.address)) {
                        allTraders.set(whale.address, {
                            address: whale.address,
                            score: whale.netPosition, // Using net position as a simple score
                            tags: ['WHALE'],
                            lastSeen: whale.lastSeenDate
                        });
                    } else {
                        // Update existing trader
                        const existing = allTraders.get(whale.address)!;
                        existing.score += whale.netPosition;
                        if (!existing.tags.includes('MULTI_TOKEN')) {
                            existing.tags.push('MULTI_TOKEN');
                        }
                    }
                }
            } catch (error) {
                console.error(`Error fetching whales for token ${token}:`, error);
            }
        }

        // Convert to array and sort by score (descending)
        return Array.from(allTraders.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }
}
