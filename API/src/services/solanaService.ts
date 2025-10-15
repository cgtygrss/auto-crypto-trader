import { 
    Connection, 
    PublicKey, 
    clusterApiUrl,
    LAMPORTS_PER_SOL,
    ParsedAccountData,
    AccountInfo
} from '@solana/web3.js';

/**
 * Solana Service for blockchain interactions
 */
class SolanaService {
    private connection: Connection;
    private network: string;

    constructor() {
        // Get network from environment or default to devnet
        this.network = process.env.SOLANA_NETWORK || 'devnet';
        
        // Use custom RPC URL or cluster API URL
        const rpcUrl = process.env.SOLANA_RPC_URL || clusterApiUrl(this.network as any);
        this.connection = new Connection(rpcUrl, 'confirmed');
    }

    /**
     * Get account balance in SOL and lamports
     */
    async getBalance(publicKeyString: string) {
        try {
            const publicKey = new PublicKey(publicKeyString);
            const lamports = await this.connection.getBalance(publicKey);
            
            return {
                lamports,
                sol: lamports / LAMPORTS_PER_SOL,
                publicKey: publicKeyString
            };
        } catch (error: any) {
            throw new Error(`Failed to get balance: ${error.message}`);
        }
    }

    /**
     * Get account information
     */
    async getAccountInfo(publicKeyString: string) {
        try {
            const publicKey = new PublicKey(publicKeyString);
            const accountInfo = await this.connection.getAccountInfo(publicKey);
            
            if (!accountInfo) {
                return null;
            }

            return {
                lamports: accountInfo.lamports,
                sol: accountInfo.lamports / LAMPORTS_PER_SOL,
                owner: accountInfo.owner.toBase58(),
                executable: accountInfo.executable,
                rentEpoch: accountInfo.rentEpoch,
                dataLength: accountInfo.data.length,
                publicKey: publicKeyString
            };
        } catch (error: any) {
            throw new Error(`Failed to get account info: ${error.message}`);
        }
    }

    /**
     * Get token accounts owned by an address
     */
    async getTokenAccounts(publicKeyString: string) {
        try {
            const publicKey = new PublicKey(publicKeyString);
            const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
                publicKey,
                { programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') }
            );

            return tokenAccounts.value.map(account => {
                const parsedInfo = (account.account.data as ParsedAccountData).parsed.info;
                return {
                    pubkey: account.pubkey.toBase58(),
                    mint: parsedInfo.mint,
                    owner: parsedInfo.owner,
                    tokenAmount: {
                        amount: parsedInfo.tokenAmount.amount,
                        decimals: parsedInfo.tokenAmount.decimals,
                        uiAmount: parsedInfo.tokenAmount.uiAmount,
                        uiAmountString: parsedInfo.tokenAmount.uiAmountString
                    },
                    state: parsedInfo.state
                };
            });
        } catch (error: any) {
            throw new Error(`Failed to get token accounts: ${error.message}`);
        }
    }

    /**
     * Get recent transactions for an address
     */
    async getTransactionHistory(publicKeyString: string, limit: number = 10) {
        try {
            const publicKey = new PublicKey(publicKeyString);
            const signatures = await this.connection.getSignaturesForAddress(
                publicKey, 
                { limit }
            );

            const transactions = await Promise.all(
                signatures.map(async (sig) => {
                    const tx = await this.connection.getParsedTransaction(
                        sig.signature,
                        { maxSupportedTransactionVersion: 0 }
                    );
                    
                    return {
                        signature: sig.signature,
                        slot: sig.slot,
                        blockTime: sig.blockTime,
                        confirmationStatus: sig.confirmationStatus,
                        err: sig.err,
                        memo: sig.memo,
                        fee: tx?.meta?.fee,
                        status: tx?.meta?.err ? 'failed' : 'success'
                    };
                })
            );

            return transactions;
        } catch (error: any) {
            throw new Error(`Failed to get transaction history: ${error.message}`);
        }
    }

    /**
     * Get current slot (block height)
     */
    async getCurrentSlot() {
        try {
            return await this.connection.getSlot();
        } catch (error: any) {
            throw new Error(`Failed to get current slot: ${error.message}`);
        }
    }

    /**
     * Get block time for a specific slot
     */
    async getBlockTime(slot: number) {
        try {
            return await this.connection.getBlockTime(slot);
        } catch (error: any) {
            throw new Error(`Failed to get block time: ${error.message}`);
        }
    }

    /**
     * Get recent block hash
     */
    async getRecentBlockhash() {
        try {
            const { blockhash, lastValidBlockHeight } = await this.connection.getLatestBlockhash();
            return {
                blockhash,
                lastValidBlockHeight
            };
        } catch (error: any) {
            throw new Error(`Failed to get recent blockhash: ${error.message}`);
        }
    }

    /**
     * Get network version
     */
    async getVersion() {
        try {
            return await this.connection.getVersion();
        } catch (error: any) {
            throw new Error(`Failed to get version: ${error.message}`);
        }
    }

    /**
     * Get supply information
     */
    async getSupply() {
        try {
            const supply = await this.connection.getSupply();
            return {
                total: supply.value.total / LAMPORTS_PER_SOL,
                circulating: supply.value.circulating / LAMPORTS_PER_SOL,
                nonCirculating: supply.value.nonCirculating / LAMPORTS_PER_SOL,
                nonCirculatingAccounts: supply.value.nonCirculatingAccounts.map(acc => acc.toBase58())
            };
        } catch (error: any) {
            throw new Error(`Failed to get supply: ${error.message}`);
        }
    }

    /**
     * Get performance samples
     */
    async getPerformanceSamples(limit: number = 10) {
        try {
            const samples = await this.connection.getRecentPerformanceSamples(limit);
            return samples.map(sample => ({
                slot: sample.slot,
                numTransactions: sample.numTransactions,
                numSlots: sample.numSlots,
                samplePeriodSecs: sample.samplePeriodSecs,
                tps: sample.numTransactions / sample.samplePeriodSecs
            }));
        } catch (error: any) {
            throw new Error(`Failed to get performance samples: ${error.message}`);
        }
    }

    /**
     * Check if an address is valid
     */
    isValidAddress(address: string): boolean {
        try {
            new PublicKey(address);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Get connection info
     */
    getConnectionInfo() {
        return {
            network: this.network,
            rpcEndpoint: this.connection.rpcEndpoint
        };
    }
}

export default new SolanaService();
