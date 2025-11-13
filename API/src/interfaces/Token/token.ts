export interface TokenTransfer {
  signature: string;
  date: string;
  wallet: string;
  type: 'BUY' | 'SELL';
  tokenAmount: number;
  solAmount: number;
  price: number;
}

export interface WhaleWallet {
  address: string;
  totalBuyAmount: number;
  totalSellAmount: number;
  netPosition: number;
  transactionCount: number;
  firstSeenDate: string;
  lastSeenDate: string;
}