import logging
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Dict, List, Optional

logger = logging.getLogger(__name__)

class SignalEngine:
    def __init__(self, huge_buy_threshold: float = 100.0, consensus_window_minutes: int = 15, consensus_threshold: int = 3):
        self.huge_buy_threshold = huge_buy_threshold # in SOL
        self.consensus_window = timedelta(minutes=consensus_window_minutes)
        self.consensus_threshold = consensus_threshold
        
        # Store recent buys: token_mint -> list of (timestamp, wallet, amount_sol)
        self.recent_buys: Dict[str, List] = defaultdict(list)

    def process_transaction(self, tx_data: Dict) -> Optional[Dict]:
        """
        Process a parsed transaction and return a Signal if detected.
        tx_data expected format: {
            'signature': str,
            'type': 'BUY' | 'SELL',
            'tokenMint': str,
            'solAmount': float,
            'wallet': str,
            'timestamp': datetime
        }
        """
        if not tx_data:
            return None

        signal = None
        
        if tx_data['type'] == 'BUY':
            # 1. Check Huge Buy
            if tx_data['solAmount'] >= self.huge_buy_threshold:
                signal = {
                    'type': 'HUGE_BUY',
                    'token': tx_data['tokenMint'],
                    'amount': tx_data['solAmount'],
                    'wallet': tx_data['wallet'],
                    'signature': tx_data['signature'],
                    'message': f"🚨 HUGE BUY DETECTED! {tx_data['solAmount']:.2f} SOL on {tx_data['tokenMint']} by {tx_data['wallet']}"
                }
            
            # 2. Check Consensus Buy
            self._clean_old_buys()
            self.recent_buys[tx_data['tokenMint']].append({
                'timestamp': datetime.now(),
                'wallet': tx_data['wallet'],
                'amount': tx_data['solAmount']
            })
            
            unique_buyers = set(b['wallet'] for b in self.recent_buys[tx_data['tokenMint']])
            if len(unique_buyers) >= self.consensus_threshold:
                # Only trigger if this is the Nth buyer to avoid spamming on every subsequent buy?
                # For now, let's return a signal.
                signal = {
                    'type': 'CONSENSUS_BUY',
                    'token': tx_data['tokenMint'],
                    'count': len(unique_buyers),
                    'message': f"👥 CONSENSUS BUY! {len(unique_buyers)} wallets bought {tx_data['tokenMint']} in last {self.consensus_window.seconds//60} mins."
                }

        elif tx_data['type'] == 'SELL':
            # 3. Sell Signal
            # Simple logic: any sell from tracked wallet is a signal? Or only huge sells?
            # Let's alert on huge sells or if we hold the position (not tracked here).
            if tx_data['solAmount'] >= self.huge_buy_threshold: # Using same threshold for sell
                 signal = {
                    'type': 'HUGE_SELL',
                    'token': tx_data['tokenMint'],
                    'amount': tx_data['solAmount'],
                    'wallet': tx_data['wallet'],
                    'signature': tx_data['signature'],
                    'message': f"🔴 HUGE SELL DETECTED! {tx_data['solAmount']:.2f} SOL on {tx_data['tokenMint']} by {tx_data['wallet']}"
                }

        return signal

    def _clean_old_buys(self):
        """Remove buys older than the consensus window."""
        now = datetime.now()
        for token in list(self.recent_buys.keys()):
            self.recent_buys[token] = [
                b for b in self.recent_buys[token] 
                if now - b['timestamp'] <= self.consensus_window
            ]
            if not self.recent_buys[token]:
                del self.recent_buys[token]
