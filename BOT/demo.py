import asyncio
import logging
import os
from dotenv import load_dotenv
from services.auth import AuthAPI
from services.trader_service import TraderServiceAPI
from signals.engine import SignalEngine
from ml.news_scraper import NewsScraper
from ml.sentiment import SentimentAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

load_dotenv()

async def demo_mode():
    """
    Demo mode: Fetch traders and simulate signals without WebSocket tracking.
    """
    # Configuration
    BASE_URL = os.getenv("API_URL", "http://localhost:3000")
    EMAIL = "cgtygrss@gmail.com"
    PASSWORD = "cagatay479"
    
    # Initialize services
    auth = AuthAPI(base_url=BASE_URL)
    trader_service = TraderServiceAPI(base_url=BASE_URL)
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
        traders = trader_service.get_profitable_traders(limit=100)
        logger.info(f"✅ Found {len(traders)} traders to track.")
        
        print("\n" + "="*80)
        print("🐋 TOP PROFITABLE TRADERS")
        print("="*80)
        for i, wallet in enumerate(traders[:10], 1):
            print(f"{i}. {wallet[:8]}...{wallet[-8:]}")
        
        # 3. Simulate some signals
        print("\n" + "="*80)
        print("🔔 SIMULATING TRADING SIGNALS")
        print("="*80)
        
        # Simulate a HUGE BUY
        mock_huge_buy = {
            'signature': 'demo_sig_123',
            'type': 'BUY',
            'tokenMint': 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', # BONK
            'solAmount': 150.0,
            'wallet': traders[0] if traders else 'unknown',
            'timestamp': 0
        }
        
        signal = signal_engine.process_transaction(mock_huge_buy)
        if signal:
            print(f"\n{signal['message']}")
            
            # Check News Sentiment
            logger.info("📰 Fetching latest crypto news...")
            news = await news_scraper.fetch_latest_news(limit=5)
            
            print("\n📰 Latest News Sentiment:")
            avg_sentiment = 0
            for item in news:
                score = sentiment_analyzer.analyze(item['title'])
                avg_sentiment += score
                sentiment_label = sentiment_analyzer.get_recommendation(score)
                print(f"   [{sentiment_label:>8}] {item['title'][:80]}... (Score: {score:.2f})")
            
            if news:
                avg_sentiment /= len(news)
            
            recommendation = sentiment_analyzer.get_recommendation(avg_sentiment)
            print(f"\n🧠 ML Recommendation: {recommendation} (Avg Score: {avg_sentiment:.2f})")
            
            if recommendation == "POSITIVE" and signal['type'] in ['HUGE_BUY', 'CONSENSUS_BUY']:
                print("\n🚀 FINAL DECISION: BUY NOW!")
            elif recommendation == "NEGATIVE" and signal['type'] == 'HUGE_SELL':
                print("\n🔴 FINAL DECISION: SELL NOW!")
            else:
                print("\n⚠️  FINAL DECISION: HOLD / WATCH")
        
        # Simulate CONSENSUS BUY
        print("\n" + "="*80)
        print("Simulating multiple wallets buying the same token...")
        print("="*80)
        
        for i in range(4):
            mock_consensus = {
                'signature': f'demo_sig_{i}',
                'type': 'BUY',
                'tokenMint': 'JUPyiwrYJFskUPiHa7hkeR8VUtkTrVMnCsQXk5mYgz5', # JUP
                'solAmount': 50.0,
                'wallet': traders[i] if i < len(traders) else f'wallet_{i}',
                'timestamp': 0
            }
            signal = signal_engine.process_transaction(mock_consensus)
            if signal:
                print(f"\n{signal['message']}")
        
        print("\n" + "="*80)
        print("✅ Demo completed!")
        print("="*80)
        
    except Exception as e:
        logger.error(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(demo_mode())
