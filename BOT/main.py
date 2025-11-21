import asyncio
import logging
import os
from dotenv import load_dotenv
from services.auth import AuthAPI
from services.trader_service import TraderServiceAPI
from tracker.wallet_tracker import WalletTracker
from signals.engine import SignalEngine
from ml.news_scraper import NewsScraper
from ml.sentiment import SentimentAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

load_dotenv()

async def main():
    # Configuration
    BASE_URL = os.getenv("API_URL", "http://localhost:3000")
    WS_URL = os.getenv("WS_URL", "wss://api.mainnet-beta.solana.com") # Or Helius WS
    RPC_URL = os.getenv("RPC_URL", "https://api.mainnet-beta.solana.com")
    
    EMAIL = "cgtygrss@gmail.com"
    PASSWORD = "cagatay479"
    
    # Initialize services
    auth = AuthAPI(base_url=BASE_URL)
    trader_service = TraderServiceAPI(base_url=BASE_URL)
    tracker = WalletTracker(rpc_url=RPC_URL, ws_url=WS_URL)
    signal_engine = SignalEngine()
    news_scraper = NewsScraper()
    sentiment_analyzer = SentimentAnalyzer()
    
    try:
        # 1. Login
        logger.info("🔐 Logging in...")
        auth.login(EMAIL, PASSWORD)
        token = auth.get_access_token()
        trader_service.set_token(token)
        logger.info("✅ Logged in successfully")
        
        # 2. Get Profitable Traders
        logger.info("📋 Fetching profitable traders list...")
        traders = trader_service.get_profitable_traders(limit=1000)
        logger.info(f"✅ Found {len(traders)} traders to track.")
        
        if not traders:
            logger.warning("No traders found. Exiting.")
            return

        tracker.set_wallets(traders)
        
        # 3. Define Callback for Transactions
        async def on_transaction(signature: str):
            # In a real app, we would fetch the tx details here.
            # For simulation/MVP, we'll create a mock tx_data or fetch it if possible.
            # Since fetching every tx is heavy, let's assume we get parsed data or just log it.
            
            # TODO: Implement actual tx fetching. For now, we simulate a "Buy" for demonstration
            # if we receive a signature (which means one of our tracked wallets did something).
            
            logger.info(f"🔔 Transaction detected: {signature}")
            
            # MOCK DATA for Signal Engine
            mock_tx = {
                'signature': signature,
                'type': 'BUY', # Assume BUY for testing
                'tokenMint': 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', # BONK
                'solAmount': 150.0, # Huge buy
                'wallet': traders[0] if traders else 'unknown',
                'timestamp': 0
            }
            
            signal = signal_engine.process_transaction(mock_tx)
            
            if signal:
                print(f"\n{signal['message']}")
                
                # 4. Check News Sentiment
                logger.info("📰 Checking news sentiment...")
                news = await news_scraper.fetch_latest_news(limit=3)
                avg_sentiment = 0
                for item in news:
                    score = sentiment_analyzer.analyze(item['title'])
                    avg_sentiment += score
                    print(f"   - {item['title']} (Score: {score:.2f})")
                
                if news:
                    avg_sentiment /= len(news)
                
                recommendation = sentiment_analyzer.get_recommendation(avg_sentiment)
                print(f"🧠 ML Recommendation: {recommendation} (Avg Score: {avg_sentiment:.2f})")
                
                if recommendation == "POSITIVE" and signal['type'] in ['HUGE_BUY', 'CONSENSUS_BUY']:
                    print("🚀 FINAL DECISION: BUY NOW!")
                elif recommendation == "NEGATIVE" and signal['type'] == 'HUGE_SELL':
                    print("qw FINAL DECISION: SELL NOW!")
                else:
                    print("⚠️ FINAL DECISION: HOLD / WATCH")

        tracker.add_callback(on_transaction)
        
        # 5. Start Tracking
        await tracker.start_tracking()
        
    except Exception as e:
        logger.error(f"❌ Error: {e}")
    
    finally:
        await tracker.stop()
        # auth.logout()

if __name__ == "__main__":
    asyncio.run(main())