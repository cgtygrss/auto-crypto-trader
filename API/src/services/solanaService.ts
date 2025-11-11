import { createSolanaRpc, address } from '@solana/kit';
import type { Address } from '@solana/addresses';

const LAMPORTS_PER_SOL = 1_000_000_000;
const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

/**
 * Solana Service for blockchain interactions using @solana/kit
 */
class SolanaService {
    private rpc: ReturnType<typeof createSolanaRpc>;
    private network: string;
    private rpcUrl: string;

    constructor() {
        this.network = process.env.SOLANA_NETWORK || 'devnet';
        this.rpcUrl = process.env.SOLANA_RPC_URL || this.getClusterUrl(this.network);
        this.rpc = createSolanaRpc(this.rpcUrl);
    }

    /**
     * Get cluster URL based on network
     */
    private getClusterUrl(network: string): string {
        const urls: Record<string, string> = {
            'mainnet-beta': 'https://api.mainnet-beta.solana.com',
            'testnet': 'https://api.testnet.solana.com',
            'devnet': 'https://api.devnet.solana.com'
        };
        return urls[network] || urls['devnet'];
    }

    /**
     * Convert address string to Address type
     */
    private parseAddress(addressString: string): Address {
        return address(addressString);
    }

    /**
     * Convert lamports to SOL
     */
    private lamportsToSol(lamports: bigint | number): number {
        return Number(lamports) / LAMPORTS_PER_SOL;
    }

    /**
     * Get account balance in SOL and lamports
     */
    async getBalance(publicKeyString: string) {
        try {
            const publicKey = this.parseAddress(publicKeyString);
            const { value: balance } = await this.rpc.getBalance(publicKey).send();
            
            return {
                lamports: String(balance),
                sol: this.lamportsToSol(balance),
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
            const publicKey = this.parseAddress(publicKeyString);
            const accountInfo = await this.rpc.getAccountInfo(publicKey, { encoding: 'base64' }).send();
            
            if (!accountInfo.value) {
                return null;
            }

            const account = accountInfo.value;
            
            return {
                lamports: String(account.lamports),
                sol: this.lamportsToSol(account.lamports),
                owner: account.owner.toString(),
                executable: account.executable,
                dataLength: account.data?.[0]?.length || 0,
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
            const publicKey = this.parseAddress(publicKeyString);
            const tokenProgramId = this.parseAddress(TOKEN_PROGRAM_ID);
            
            const { value: tokenAccounts } = await this.rpc.getTokenAccountsByOwner(
                publicKey,
                { programId: tokenProgramId },
                { encoding: 'jsonParsed' }
            ).send();

            return tokenAccounts.map((account: any) => {
                const { parsed: { info } } = account.account.data;
                return {
                    pubkey: account.pubkey.toString(),
                    mint: info.mint,
                    owner: info.owner,
                    tokenAmount: {
                        amount: info.tokenAmount.amount,
                        decimals: info.tokenAmount.decimals,
                        uiAmount: info.tokenAmount.uiAmount,
                        uiAmountString: info.tokenAmount.uiAmountString
                    },
                    state: info.state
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
            const publicKey = this.parseAddress(publicKeyString);
            const signatures = await this.rpc.getSignaturesForAddress(publicKey, { limit }).send();

            const transactions = await Promise.all(
                signatures.map(async (sig: any) => {
                    const tx = await this.rpc.getTransaction(sig.signature, { 
                        encoding: 'jsonParsed',
                        maxSupportedTransactionVersion: 0 
                    }).send();
                    
                    return {
                        signature: sig.signature,
                        slot: String(sig.slot),
                        blockTime: sig.blockTime,
                        confirmationStatus: sig.confirmationStatus,
                        err: sig.err,
                        memo: sig.memo,
                        fee: tx?.meta?.fee ? String(tx.meta.fee) : undefined,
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
    async getCurrentSlot(): Promise<string> {
        try {
            const slot = await this.rpc.getSlot().send();
            return String(slot);
        } catch (error: any) {
            throw new Error(`Failed to get current slot: ${error.message}`);
        }
    }

    /**
     * Get block time for a specific slot
     */
    async getBlockTime(slot: number | string) {
        try {
            const slotBigInt = BigInt(slot);
            return await this.rpc.getBlockTime(slotBigInt).send();
        } catch (error: any) {
            throw new Error(`Failed to get block time: ${error.message}`);
        }
    }

    /**
     * Get recent block hash
     */
    async getRecentBlockhash() {
        try {
            const { value: blockhash } = await this.rpc.getLatestBlockhash().send();
            return {
                blockhash: blockhash.blockhash,
                lastValidBlockHeight: String(blockhash.lastValidBlockHeight)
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
            return await this.rpc.getVersion().send();
        } catch (error: any) {
            throw new Error(`Failed to get version: ${error.message}`);
        }
    }

    /**
     * Get supply information
     */
    async getSupply() {
        try {
            const { value: supply } = await this.rpc.getSupply().send();
            return {
                total: this.lamportsToSol(supply.total),
                circulating: this.lamportsToSol(supply.circulating),
                nonCirculating: this.lamportsToSol(supply.nonCirculating),
                nonCirculatingAccounts: supply.nonCirculatingAccounts.map(acc => acc.toString())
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
            const samples = await this.rpc.getRecentPerformanceSamples(limit).send();
            return samples.map((sample: any) => ({
                slot: String(sample.slot),
                numTransactions: String(sample.numTransactions),
                numSlots: String(sample.numSlots),
                samplePeriodSecs: sample.samplePeriodSecs,
                tps: Number(sample.numTransactions) / sample.samplePeriodSecs
            }));
        } catch (error: any) {
            throw new Error(`Failed to get performance samples: ${error.message}`);
        }
    }

    /**
     * Check if an address is valid
     */
    isValidAddress(addressString: string): boolean {
        try {
            this.parseAddress(addressString);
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
            rpcEndpoint: this.rpcUrl
        };
    }
}

export default new SolanaService();
