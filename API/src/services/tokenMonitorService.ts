import { Connection, PublicKey, ParsedTransactionWithMeta, VersionedTransactionResponse } from '@solana/web3.js';
import axios from 'axios';
import NodeCache from 'node-cache';
import { TokenTransfer, WhaleWallet } from '../interfaces/Token/token';
import dotenv from 'dotenv';

dotenv.config();

// Cache configuration from environment
const CACHE_TTL = parseInt(process.env.CACHE_TTL || '300');
const cache = new NodeCache({ stdTTL: CACHE_TTL });

// Helius API key from environment
const HELIUS_API_KEY = process.env.HELIUS_API_KEY || '';

// Use multiple RPC endpoints for better reliability
const RPC_ENDPOINTS = [
  process.env.HELIUS_RPC_URL,
  process.env.SOLANA_RPC_URL,
  process.env.SOLANA_RPC_URL_BACKUP
].filter(url => url && (url.startsWith('http://') || url.startsWith('https://')));

// Ensure we have at least one valid endpoint
if (RPC_ENDPOINTS.length === 0) {
  RPC_ENDPOINTS.push('https://api.mainnet-beta.solana.com');
  console.warn('No valid RPC endpoints configured, using default');
}

let currentEndpointIndex = 0;
let requestCount = 0;
let lastResetTime = Date.now();
const MAX_REQUESTS_PER_SECOND = parseInt(process.env.MAX_REQUESTS_PER_SECOND || '5');

// Helper function to format date
const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
};

// Rate limiter
const rateLimiter = async () => {
  const now = Date.now();
  if (now - lastResetTime > 1000) {
    requestCount = 0;
    lastResetTime = now;
  }
  
  if (requestCount >= MAX_REQUESTS_PER_SECOND) {
    const waitTime = 1000 - (now - lastResetTime);
    await new Promise(resolve => setTimeout(resolve, waitTime));
    requestCount = 0;
    lastResetTime = Date.now();
  }
  
  requestCount++;
};

const getConnection = (): Connection => {
  const endpoint = RPC_ENDPOINTS[currentEndpointIndex] || RPC_ENDPOINTS[0];
  return new Connection(endpoint, {
    commitment: 'confirmed',
    confirmTransactionInitialTimeout: 60000
  });
};

// Fallback to next RPC if current fails
const getConnectionWithFallback = async (): Promise<Connection> => {
  try {
    const conn = getConnection();
    await conn.getVersion();
    return conn;
  } catch (error) {
    currentEndpointIndex = (currentEndpointIndex + 1) % RPC_ENDPOINTS.length;
    return getConnection();
  }
};

const parseTransaction = (
  transaction: ParsedTransactionWithMeta | VersionedTransactionResponse | null,
  tokenMintAddress: string
): TokenTransfer | null => {
  if (!transaction || !transaction.meta || !transaction.blockTime) {
    return null;
  }

  try {
    const meta = transaction.meta;
    const preBalances = meta.preTokenBalances || [];
    const postBalances = meta.postTokenBalances || [];

    const preBalance = preBalances.find(b => b.mint === tokenMintAddress);
    const postBalance = postBalances.find(b => b.mint === tokenMintAddress);

    if (!preBalance || !postBalance) {
      return null;
    }

    const preAmount = parseFloat(preBalance.uiTokenAmount.uiAmountString || '0');
    const postAmount = parseFloat(postBalance.uiTokenAmount.uiAmountString || '0');
    const tokenChange = postAmount - preAmount;

    if (tokenChange === 0) {
      return null;
    }

    const solPreBalance = meta.preBalances[0] / 1e9;
    const solPostBalance = meta.postBalances[0] / 1e9;
    const solChange = Math.abs(solPostBalance - solPreBalance);

    const wallet = preBalance.owner || postBalance.owner || '';
    const type: 'BUY' | 'SELL' = tokenChange > 0 ? 'BUY' : 'SELL';
    const timestamp = transaction.blockTime * 1000;

    return {
      signature: (transaction as any).transaction?.signatures?.[0] || '',
      date: formatDate(timestamp),
      wallet,
      type,
      tokenAmount: Math.abs(tokenChange),
      solAmount: solChange,
      price: Math.abs(tokenChange) > 0 ? solChange / Math.abs(tokenChange) : 0
    };
  } catch (error) {
    console.error('Error parsing transaction:', error);
    return null;
  }
};

export const getTokenTransactionsHelius = async (
  tokenMintAddress: string,
  limit: number = 100
): Promise<TokenTransfer[]> => {
  const cacheKey = `helius:${tokenMintAddress}:${limit}`;
  const cached = cache.get<TokenTransfer[]>(cacheKey);
  if (cached) return cached;

  if (!HELIUS_API_KEY) {
    console.warn('HELIUS_API_KEY not set, falling back to RPC');
    return getTokenTransactions(tokenMintAddress, limit);
  }

  try {
    const response = await axios.get(
      `https://api.helius.xyz/v0/token-metadata`,
      {
        params: {
          'api-key': HELIUS_API_KEY,
          mintAccounts: [tokenMintAddress]
        }
      }
    );

    console.log('Using RPC method for transaction data');
    return getTokenTransactions(tokenMintAddress, limit);
  } catch (error: any) {
    console.error('Helius API error, falling back to RPC:', error.message);
    return getTokenTransactions(tokenMintAddress, limit);
  }
};

export const getTokenTransactions = async (
  tokenMintAddress: string,
  limit: number = 100
): Promise<TokenTransfer[]> => {
  const cacheKey = `tx:${tokenMintAddress}:${limit}`;
  const cached = cache.get<TokenTransfer[]>(cacheKey);
  if (cached) return cached;

  try {
    await rateLimiter();
    const connection = await getConnectionWithFallback();
    const tokenMint = new PublicKey(tokenMintAddress);
    
    const signatures = await connection.getSignaturesForAddress(tokenMint, { 
      limit: Math.min(limit, 100)
    });
    
    const transfers: TokenTransfer[] = [];
    const BATCH_SIZE = 5;
    
    for (let i = 0; i < signatures.length; i += BATCH_SIZE) {
      const batch = signatures.slice(i, i + BATCH_SIZE);
      
      await rateLimiter();
      
      const txPromises = batch.map(async (sigInfo) => {
        try {
          await rateLimiter();
          return await connection.getParsedTransaction(sigInfo.signature, {
            maxSupportedTransactionVersion: 0,
            commitment: 'confirmed'
          });
        } catch (error) {
          return null;
        }
      });
      
      const txResults = await Promise.allSettled(txPromises);
      
      for (const result of txResults) {
        if (result.status === 'fulfilled' && result.value) {
          const transfer = parseTransaction(result.value, tokenMintAddress);
          if (transfer) {
            transfers.push(transfer);
          }
        }
      }
      
      if (i + BATCH_SIZE < signatures.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    cache.set(cacheKey, transfers);
    return transfers;
  } catch (error: any) {
    throw new Error(`Failed to get token transactions: ${error.message}`);
  }
};

export const getTokenTransactionsOptimized = async (
  tokenMintAddress: string,
  limit: number = 100
): Promise<TokenTransfer[]> => {
  return getTokenTransactions(tokenMintAddress, limit);
};

export const getWhaleWallets = async (
  tokenMintAddress: string,
  minAmount: number = 1000,
  limit: number = 1000
): Promise<WhaleWallet[]> => {
  const cacheKey = `whales:${tokenMintAddress}:${minAmount}:${limit}`;
  const cached = cache.get<WhaleWallet[]>(cacheKey);
  if (cached) return cached;

  try {
    const transfers = await getTokenTransactionsOptimized(tokenMintAddress, Math.min(limit, 100));
    
    const walletMap = new Map<string, WhaleWallet>();
    
    for (const transfer of transfers) {
      if (!walletMap.has(transfer.wallet)) {
        walletMap.set(transfer.wallet, {
          address: transfer.wallet,
          totalBuyAmount: 0,
          totalSellAmount: 0,
          netPosition: 0,
          transactionCount: 0,
          firstSeenDate: transfer.date,
          lastSeenDate: transfer.date
        });
      }
      
      const wallet = walletMap.get(transfer.wallet)!;
      wallet.transactionCount++;
      
      if (transfer.date > wallet.lastSeenDate) {
        wallet.lastSeenDate = transfer.date;
      }
      if (transfer.date < wallet.firstSeenDate) {
        wallet.firstSeenDate = transfer.date;
      }
      
      if (transfer.type === 'BUY') {
        wallet.totalBuyAmount += transfer.tokenAmount;
      } else {
        wallet.totalSellAmount += transfer.tokenAmount;
      }
      
      wallet.netPosition = wallet.totalBuyAmount - wallet.totalSellAmount;
    }
    
    const result = Array.from(walletMap.values())
      .filter(w => w.totalBuyAmount >= minAmount || w.totalSellAmount >= minAmount)
      .sort((a, b) => b.netPosition - a.netPosition);
    
    cache.set(cacheKey, result);
    return result;
  } catch (error: any) {
    throw new Error(`Failed to get whale wallets: ${error.message}`);
  }
};

export const getTopBuyers = async (
  tokenMintAddress: string,
  limit: number = 20
): Promise<TokenTransfer[]> => {
  const cacheKey = `buyers:${tokenMintAddress}:${limit}`;
  const cached = cache.get<TokenTransfer[]>(cacheKey);
  if (cached) return cached;

  try {
    const transfers = await getTokenTransactionsOptimized(tokenMintAddress, 100);
    
    const result = transfers
      .filter(t => t.type === 'BUY')
      .sort((a, b) => b.tokenAmount - a.tokenAmount)
      .slice(0, limit);
    
    cache.set(cacheKey, result);
    return result;
  } catch (error: any) {
    throw new Error(`Failed to get top buyers: ${error.message}`);
  }
};

export const getTopSellers = async (
  tokenMintAddress: string,
  limit: number = 20
): Promise<TokenTransfer[]> => {
  const cacheKey = `sellers:${tokenMintAddress}:${limit}`;
  const cached = cache.get<TokenTransfer[]>(cacheKey);
  if (cached) return cached;

  try {
    const transfers = await getTokenTransactionsOptimized(tokenMintAddress, 100);
    
    const result = transfers
      .filter(t => t.type === 'SELL')
      .sort((a, b) => b.tokenAmount - a.tokenAmount)
      .slice(0, limit);
    
    cache.set(cacheKey, result);
    return result;
  } catch (error: any) {
    throw new Error(`Failed to get top sellers: ${error.message}`);
  }
};