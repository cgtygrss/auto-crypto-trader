import asyncio
import logging
import os
import ssl
import certifi
from datetime import datetime
from dotenv import load_dotenv
from services.auth import AuthAPI
from services.trader_service import TraderServiceAPI
from services.token_monitor import TokenMonitorAPI
from signals.engine import SignalEngine
from ml.news_scraper import NewsScraper
from ml.sentiment import SentimentAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

load_dotenv()

async def fetch_live_data():
    """
    Fetch live transaction data from Solana for tracked wallets.
    """
    # Configuration
    BASE_URL = os.getenv("API_URL", "http://localhost:3000")
    EMAIL = "cgtygrss@gmail.com"
    PASSWORD = "cagatay479"
    
    # Popular tokens to monitor
    TOKENS_TO_MONITOR = [
        ("BONK", "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"),
        ("JUP", "JUPyiwrYJFskUPiHa7hkeR8VUtkTrVMnCsQXk5mYgz5"),
    ]
    
    # Initialize services
    auth = AuthAPI(base_url=BASE_URL)
    trader_service = TraderServiceAPI(base_url=BASE_URL)
    token_monitor = TokenMonitorAPI(base_url=BASE_URL)
    signal_engine = SignalEngine()
    news_scraper = NewsScraper()
    sentiment_analyzer = SentimentAnalyzer()
    
    try:
        # 1. Login
        logger.info("🔐 Logging in...")
        auth.login(EMAIL, PASSWORD)
        token = auth.get_access_token()
        trader_service.set_token(token)
        token_monitor.set_token(token)
        logger.info("✅ Logged in successfully")
        
        # 2. Get Profitable Traders
        logger.info("📋 Fetching profitable traders list...")
        traders = trader_service.get_profitable_traders(limit=100)
        logger.info(f"✅ Found {len(traders)} traders to track.")
        
        print("\n" + "="*100)
        print("🐋 TRACKING PROFITABLE TRADERS")
        print("="*100)
        print(f"Monitoring {len(traders)} wallets for trading activity...\n")
        
        # 3. Monitor tokens and detect signals
        for token_name, token_mint in TOKENS_TO_MONITOR:
            print("="*100)
            print(f"📊 Analyzing {token_name} ({token_mint[:8]}...)")
            print("="*100)
            
            # Get top buyers (LIVE DATA)
            logger.info(f"Fetching live buy data for {token_name}...")
            buyers_data = token_monitor.get_top_buyers(token_mint, limit=10)
            
            if buyers_data and 'data' in buyers_data and 'buyers' in buyers_data['data']:
                buyers = buyers_data['data']['buyers']
                
                print(f"\n🟢 TOP 10 BIGGEST BUYS on {token_name}:")
                print("-" * 100)
                
                for i, buyer in enumerate(buyers[:10], 1):
                    # Check if this is a tracked wallet
                    is_tracked = buyer['wallet'] in traders
                    tracker_emoji = "⭐" if is_tracked else "  "
                    
                    print(f"{tracker_emoji} #{i:2d} | Wallet: {buyer['wallet'][:8]}...{buyer['wallet'][-8:]} | "
                          f"Amount: {buyer['tokenAmount']:,.0f} tokens | "
                          f"SOL: {buyer['solAmount']:.2f} | "
                          f"Time: {buyer['date']}")
                    
                    # Process through signal engine
                    tx_data = {
                        'signature': buyer.get('signature', 'unknown'),
                        'type': 'BUY',
                        'tokenMint': token_mint,
                        'solAmount': buyer['solAmount'],
                        'wallet': buyer['wallet'],
                        'timestamp': datetime.now()
                    }
                    
                    signal = signal_engine.process_transaction(tx_data)
                    if signal and is_tracked:
                        print(f"      🚨 SIGNAL: {signal['message']}")
            
            # Get top sellers (LIVE DATA)
            logger.info(f"Fetching live sell data for {token_name}...")
            sellers_data = token_monitor.get_top_sellers(token_mint, limit=10)
            
            if sellers_data and 'data' in sellers_data and 'sellers' in sellers_data['data']:
                sellers = sellers_data['data']['sellers']
                
                print(f"\n🔴 TOP 10 BIGGEST SELLS on {token_name}:")
                print("-" * 100)
                
                for i, seller in enumerate(sellers[:10], 1):
                    is_tracked = seller['wallet'] in traders
                    tracker_emoji = "⭐" if is_tracked else "  "
                    
                    print(f"{tracker_emoji} #{i:2d} | Wallet: {seller['wallet'][:8]}...{seller['wallet'][-8:]} | "
                          f"Amount: {seller['tokenAmount']:,.0f} tokens | "
                          f"SOL: {seller['solAmount']:.2f} | "
                          f"Time: {seller['date']}")
                    
                    # Process through signal engine
                    tx_data = {
                        'signature': seller.get('signature', 'unknown'),
                        'type': 'SELL',
                        'tokenMint': token_mint,
                        'solAmount': seller['solAmount'],
                        'wallet': seller['wallet'],
                        'timestamp': datetime.now()
                    }
                    
                    signal = signal_engine.process_transaction(tx_data)
                    if signal and is_tracked:
                        print(f"      🚨 SIGNAL: {signal['message']}")
            
            print()
        
        # 4. Fetch News Sentiment (LIVE DATA)
        print("="*100)
        print("📰 LIVE CRYPTO NEWS SENTIMENT ANALYSIS")
        print("="*100)
        
        # Fix SSL for news scraper
        ssl_context = ssl.create_default_context(cafile=certifi.where())
        
        logger.info("Fetching latest crypto news...")
        news = await news_scraper.fetch_latest_news(limit=10)
        
        if news:
            print(f"\nAnalyzing {len(news)} latest headlines:\n")
            avg_sentiment = 0
            for i, item in enumerate(news, 1):
                score = sentiment_analyzer.analyze(item['title'])
                avg_sentiment += score
                sentiment_label = sentiment_analyzer.get_recommendation(score)
                
                # Color coding
                if sentiment_label == "POSITIVE":
                    emoji = "🟢"
                elif sentiment_label == "NEGATIVE":
                    emoji = "🔴"
                else:
                    emoji = "⚪"
                
                print(f"{emoji} [{sentiment_label:>8}] {item['title']}")
                print(f"   Score: {score:.3f} | Published: {item.get('pubDate', 'N/A')}")
                print()
            
            if news:
                avg_sentiment /= len(news)
            
            overall_sentiment = sentiment_analyzer.get_recommendation(avg_sentiment)
            print("="*100)
            print(f"🧠 OVERALL MARKET SENTIMENT: {overall_sentiment} (Score: {avg_sentiment:.3f})")
            print("="*100)
        else:
            print("⚠️  Could not fetch news (SSL certificate issue)")
            print("   Run: /Applications/Python\\ 3.*/Install\\ Certificates.command")
        
        print("\n" + "="*100)
        print("✅ Live data analysis completed!")
        print("="*100)
        print("\n💡 TIP: Run this script periodically or set up a cron job for continuous monitoring")
        
    except Exception as e:
        logger.error(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(fetch_live_data())
