export interface Trader {
    address: string;
    score: number; // Heuristic score (e.g., based on volume or net profit)
    tags: string[]; // e.g., "WHALE", "SMART_MONEY"
    lastSeen: string;
}
