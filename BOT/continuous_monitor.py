import asyncio
import logging
import os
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

async def continuous_monitor(interval_seconds: int = 60):
    """
    Continuously monitor the blockchain and provide trading signals.
    """
    # Configuration
    BASE_URL = os.getenv("API_URL", "http://localhost:3000")
    EMAIL = "cgtygrss@gmail.com"
    PASSWORD = "cagatay479"
    
    # Tokens to monitor
    TOKENS_TO_MONITOR = [
        ("BONK", "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"),
        ("JUP", "JUPyiwrYJFskUPiHa7hkeR8VUtkTrVMnCsQXk5mYgz5"),
    ]
    
    # Initialize services
    auth = AuthAPI(base_url=BASE_URL)
    trader_service = TraderServiceAPI(base_url=BASE_URL)
    token_monitor = TokenMonitorAPI(base_url=BASE_URL)
    signal_engine = SignalEngine(huge_buy_threshold=50.0)  # 50 SOL threshold
    news_scraper = NewsScraper()
    sentiment_analyzer = SentimentAnalyzer()
    
    # Login once
    logger.info("🔐 Logging in...")
    auth.login(EMAIL, PASSWORD)
    token = auth.get_access_token()
    trader_service.set_token(token)
    token_monitor.set_token(token)
    logger.info("✅ Logged in successfully")
    
    # Get traders once
    logger.info("📋 Fetching profitable traders list...")
    traders = trader_service.get_profitable_traders(limit=100)
    logger.info(f"✅ Tracking {len(traders)} wallets")
    
    print("\n" + "="*100)
    print("🚀 CONTINUOUS MONITORING STARTED")
    print("="*100)
    print(f"Monitoring {len(traders)} profitable wallets")
    print(f"Checking every {interval_seconds} seconds")
    print("Press CTRL+C to stop\n")
    
    iteration = 0
    try:
        while True:
            iteration += 1
            print(f"\n{'='*100}")
            print(f"🔄 Scan #{iteration} - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"{'='*100}")
            
            signals_found = []
            
            # Monitor each token
            for token_name, token_mint in TOKENS_TO_MONITOR:
                try:
                    # Get recent buyers
                    buyers_data = token_monitor.get_top_buyers(token_mint, limit=5)
                    
                    if buyers_data and 'data' in buyers_data and 'buyers' in buyers_data['data']:
                        buyers = buyers_data['data']['buyers']
                        
                        for buyer in buyers:
                            if buyer['wallet'] in traders:
                                tx_data = {
                                    'signature': buyer.get('signature', 'unknown'),
                                    'type': 'BUY',
                                    'tokenMint': token_mint,
                                    'solAmount': buyer['solAmount'],
                                    'wallet': buyer['wallet'],
                                    'timestamp': datetime.now()
                                }
                                
                                signal = signal_engine.process_transaction(tx_data)
                                if signal:
                                    signal['token_name'] = token_name
                                    signals_found.append(signal)
                                    print(f"🟢 {token_name}: Tracked wallet bought {buyer['solAmount']:.2f} SOL")
                    
                    # Get recent sellers
                    sellers_data = token_monitor.get_top_sellers(token_mint, limit=5)
                    
                    if sellers_data and 'data' in sellers_data and 'sellers' in sellers_data['data']:
                        sellers = sellers_data['data']['sellers']
                        
                        for seller in sellers:
                            if seller['wallet'] in traders:
                                tx_data = {
                                    'signature': seller.get('signature', 'unknown'),
                                    'type': 'SELL',
                                    'tokenMint': token_mint,
                                    'solAmount': seller['solAmount'],
                                    'wallet': seller['wallet'],
                                    'timestamp': datetime.now()
                                }
                                
                                signal = signal_engine.process_transaction(tx_data)
                                if signal:
                                    signal['token_name'] = token_name
                                    signals_found.append(signal)
                                    print(f"🔴 {token_name}: Tracked wallet sold {seller['solAmount']:.2f} SOL")
                
                except Exception as e:
                    logger.error(f"Error monitoring {token_name}: {e}")
            
            # If signals found, check news sentiment
            if signals_found:
                print(f"\n⚠️  {len(signals_found)} SIGNAL(S) DETECTED!")
                
                for signal in signals_found:
                    print(f"\n{signal['message']}")
                
                # Get news sentiment
                print("\n📰 Checking market sentiment...")
                news = await news_scraper.fetch_latest_news(limit=5)
                
                if news:
                    avg_sentiment = sum(sentiment_analyzer.analyze(item['title']) for item in news) / len(news)
                    recommendation = sentiment_analyzer.get_recommendation(avg_sentiment)
                    
                    print(f"🧠 Market Sentiment: {recommendation} (Score: {avg_sentiment:.3f})")
                    
                    # Final recommendation
                    buy_signals = [s for s in signals_found if s['type'] in ['HUGE_BUY', 'CONSENSUS_BUY']]
                    sell_signals = [s for s in signals_found if s['type'] == 'HUGE_SELL']
                    
                    if buy_signals and recommendation == "POSITIVE":
                        print("\n🚀🚀🚀 STRONG BUY SIGNAL! 🚀🚀🚀")
                    elif sell_signals and recommendation == "NEGATIVE":
                        print("\n🔴🔴🔴 STRONG SELL SIGNAL! 🔴🔴🔴")
                    else:
                        print("\n⚠️  Mixed signals - HOLD/WATCH")
            else:
                print("✓ No significant activity from tracked wallets")
            
            # Wait for next iteration
            print(f"\n⏳ Next scan in {interval_seconds} seconds...")
            await asyncio.sleep(interval_seconds)
            
    except KeyboardInterrupt:
        print("\n\n" + "="*100)
        print("🛑 Monitoring stopped by user")
        print("="*100)

if __name__ == "__main__":
    asyncio.run(continuous_monitor(interval_seconds=60))
