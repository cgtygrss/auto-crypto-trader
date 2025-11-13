import { Connection, PublicKey, ParsedTransactionWithMeta } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';

const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

interface TokenTransfer {
  signature: string;
  timestamp: number;
  wallet: string;
  type: 'BUY' | 'SELL';
  tokenAmount: number;
  solAmount: number;
  price: number;
}

interface WhaleWallet {
  address: string;
  totalBuyAmount: number;
  totalSellAmount: number;
  netPosition: number;
  transactionCount: number;
  firstSeen: number;
  lastSeen: number;
}

/**
 * Get recent transactions for a specific token
 */
export const getTokenTransactions = async (
  tokenMintAddress: string,
  limit: number = 100
): Promise<TokenTransfer[]> => {
  try {
    const tokenMint = new PublicKey(tokenMintAddress);
    
    // Get signatures for the token account
    const signatures = await connection.getSignaturesForAddress(
      tokenMint,
      { limit }
    );
    
    const transfers: TokenTransfer[] = [];
    
    // Fetch and parse each transaction
    for (const sigInfo of signatures) {
      try {
        const tx = await connection.getParsedTransaction(
          sigInfo.signature,
          { maxSupportedTransactionVersion: 0 }
        );
        
        if (tx && tx.meta && tx.blockTime) {
          const transfer = parseTransaction(tx, tokenMintAddress);
          if (transfer) {
            transfers.push(transfer);
          }
        }
      } catch (error) {
        console.error(`Error parsing transaction ${sigInfo.signature}:`, error);
      }
    }
    
    return transfers;
  } catch (error: any) {
    throw new Error(`Failed to get token transactions: ${error.message}`);
  }
};

/**
 * Parse transaction to identify buy/sell
 */
const parseTransaction = (
  tx: ParsedTransactionWithMeta,
  tokenMintAddress: string
): TokenTransfer | null => {
  try {
    const { meta, transaction, blockTime } = tx;
    
    if (!meta || !blockTime) return null;
    
    const preBalances = meta.preTokenBalances || [];
    const postBalances = meta.postTokenBalances || [];
    
    let tokenAmount = 0;
    let solAmount = 0;
    let wallet = '';
    let type: 'BUY' | 'SELL' = 'BUY';
    
    // Find token balance changes
    for (let i = 0; i < postBalances.length; i++) {
      const post = postBalances[i];
      const pre = preBalances.find(p => p.accountIndex === post.accountIndex);
      
      if (post.mint === tokenMintAddress) {
        const preAmount = pre ? parseFloat(pre.uiTokenAmount.uiAmountString || '0') : 0;
        const postAmount = parseFloat(post.uiTokenAmount.uiAmountString || '0');
        
        tokenAmount = Math.abs(postAmount - preAmount);
        wallet = post.owner || '';
        type = postAmount > preAmount ? 'BUY' : 'SELL';
      }
    }
    
    // Calculate SOL amount from balance changes
    const preBalancesSol = meta.preBalances;
    const postBalancesSol = meta.postBalances;
    
    for (let i = 0; i < postBalancesSol.length; i++) {
      const diff = (postBalancesSol[i] - preBalancesSol[i]) / 1e9; // Convert lamports to SOL
      if (Math.abs(diff) > 0.001) { // Ignore dust
        solAmount = Math.abs(diff);
        break;
      }
    }
    
    if (tokenAmount === 0 || !wallet) return null;
    
    const price = solAmount / tokenAmount;
    
    return {
      signature: transaction.signatures[0],
      timestamp: blockTime * 1000,
      wallet,
      type,
      tokenAmount,
      solAmount,
      price
    };
  } catch (error) {
    return null;
  }
};

/**
 * Get whale wallets (large holders/traders)
 */
export const getWhaleWallets = async (
  tokenMintAddress: string,
  minAmount: number = 1000, // Minimum token amount to be considered a whale
  limit: number = 1000
): Promise<WhaleWallet[]> => {
  try {
    const transfers = await getTokenTransactions(tokenMintAddress, limit);
    
    // Group by wallet
    const walletMap = new Map<string, WhaleWallet>();
    
    for (const transfer of transfers) {
      if (!walletMap.has(transfer.wallet)) {
        walletMap.set(transfer.wallet, {
          address: transfer.wallet,
          totalBuyAmount: 0,
          totalSellAmount: 0,
          netPosition: 0,
          transactionCount: 0,
          firstSeen: transfer.timestamp,
          lastSeen: transfer.timestamp
        });
      }
      
      const whale = walletMap.get(transfer.wallet)!;
      
      if (transfer.type === 'BUY') {
        whale.totalBuyAmount += transfer.tokenAmount;
      } else {
        whale.totalSellAmount += transfer.tokenAmount;
      }
      
      whale.netPosition = whale.totalBuyAmount - whale.totalSellAmount;
      whale.transactionCount++;
      whale.lastSeen = Math.max(whale.lastSeen, transfer.timestamp);
      whale.firstSeen = Math.min(whale.firstSeen, transfer.timestamp);
    }
    
    // Filter whales by minimum amount
    const whales = Array.from(walletMap.values())
      .filter(w => Math.max(w.totalBuyAmount, w.totalSellAmount) >= minAmount)
      .sort((a, b) => Math.max(b.totalBuyAmount, b.totalSellAmount) - Math.max(a.totalBuyAmount, a.totalSellAmount));
    
    return whales;
  } catch (error: any) {
    throw new Error(`Failed to get whale wallets: ${error.message}`);
  }
};

/**
 * Get top buyers for a token
 */
export const getTopBuyers = async (
  tokenMintAddress: string,
  limit: number = 20
): Promise<TokenTransfer[]> => {
  try {
    const transfers = await getTokenTransactions(tokenMintAddress, 1000);
    
    return transfers
      .filter(t => t.type === 'BUY')
      .sort((a, b) => b.tokenAmount - a.tokenAmount)
      .slice(0, limit);
  } catch (error: any) {
    throw new Error(`Failed to get top buyers: ${error.message}`);
  }
};

/**
 * Get top sellers for a token
 */
export const getTopSellers = async (
  tokenMintAddress: string,
  limit: number = 20
): Promise<TokenTransfer[]> => {
  try {
    const transfers = await getTokenTransactions(tokenMintAddress, 1000);
    
    return transfers
      .filter(t => t.type === 'SELL')
      .sort((a, b) => b.tokenAmount - a.tokenAmount)
      .slice(0, limit);
  } catch (error: any) {
    throw new Error(`Failed to get top sellers: ${error.message}`);
  }
};

/**
 * Monitor token in real-time using WebSocket
 */
export const monitorTokenRealtime = async (
  tokenMintAddress: string,
  callback: (transfer: TokenTransfer) => void
) => {
  try {
    const tokenMint = new PublicKey(tokenMintAddress);
    
    // Subscribe to account changes
    const subscriptionId = connection.onLogs(
      tokenMint,
      async (logs) => {
        if (logs.err) return;
        
        try {
          const tx = await connection.getParsedTransaction(
            logs.signature,
            { maxSupportedTransactionVersion: 0 }
          );
          
          if (tx && tx.meta && tx.blockTime) {
            const transfer = parseTransaction(tx, tokenMintAddress);
            if (transfer) {
              callback(transfer);
            }
          }
        } catch (error) {
          console.error('Error processing real-time transaction:', error);
        }
      },
      'confirmed'
    );
    
    console.log(`Monitoring token ${tokenMintAddress} with subscription ${subscriptionId}`);
    
    return subscriptionId;
  } catch (error: any) {
    throw new Error(`Failed to start real-time monitoring: ${error.message}`);
  }
};

/**
 * Stop monitoring
 */
export const stopMonitoring = async (subscriptionId: number) => {
  try {
    await connection.removeOnLogsListener(subscriptionId);
    console.log(`Stopped monitoring with subscription ${subscriptionId}`);
  } catch (error: any) {
    throw new Error(`Failed to stop monitoring: ${error.message}`);
  }
};