from services.auth import AuthAPI
from services.token_monitor import TokenMonitorAPI
from datetime import datetime

def main():
    # Configuration
    BASE_URL = "http://localhost:3000"
    EMAIL = "cgtygrss@gmail.com"
    PASSWORD = "cagatay479"
    
    # Example: Bonk token on Solana
    TOKEN_MINT = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"
    
    # Initialize services
    auth = AuthAPI(base_url=BASE_URL)
    monitor = TokenMonitorAPI(base_url=BASE_URL)
    
    try:
        # Login
        print("🔐 Logging in...")
        auth.login(EMAIL, PASSWORD)
        monitor.set_token(auth.get_access_token())
        print("✅ Logged in successfully\n")
        
        # Get whale wallets
        print("🐋 Fetching whale wallets...")
        whales_data = monitor.get_whale_wallets(TOKEN_MINT, min_amount=10000)
        whales = whales_data['data']['whales']
        
        monitor.print_whale_summary(whales)
        
        # Get top buyers
        print("\n" + "="*100)
        print("📈 TOP 10 BIGGEST BUYS 💰")
        print("="*100)
        
        buyers_data = monitor.get_top_buyers(TOKEN_MINT, limit=10)
        for i, buyer in enumerate(buyers_data['data']['buyers'], 1):
            # Parse date string and reformat
            date_obj = datetime.strptime(buyer['date'], '%d.%m.%Y %H:%M:%S')
            formatted_date = date_obj.strftime('%Y-%m-%d %H:%M:%S')
            
            print(f"\n🏆 #{i}")
            print(f"   👛 Wallet: {buyer['wallet'][:8]}...{buyer['wallet'][-8:]}")
            print(f"   🪙 Amount: {buyer['tokenAmount']:,.2f} tokens")
            print(f"   💎 SOL: {buyer['solAmount']:.4f} SOL")
            print(f"   💵 Price: ${buyer['price']:.8f}")
            print(f"   🕐 Time: {formatted_date}")
        
        # Get top sellers
        print("\n" + "="*100)
        print("📉 TOP 10 BIGGEST SELLS 🔴")
        print("="*100)
        
        sellers_data = monitor.get_top_sellers(TOKEN_MINT, limit=10)
        for i, seller in enumerate(sellers_data['data']['sellers'], 1):
            # Parse date string and reformat
            date_obj = datetime.strptime(seller['date'], '%d.%m.%Y %H:%M:%S')
            formatted_date = date_obj.strftime('%Y-%m-%d %H:%M:%S')
            
            print(f"\n⚠️  #{i}")
            print(f"   👛 Wallet: {seller['wallet'][:8]}...{seller['wallet'][-8:]}")
            print(f"   🪙 Amount: {seller['tokenAmount']:,.2f} tokens")
            print(f"   💎 SOL: {seller['solAmount']:.4f} SOL")
            print(f"   💵 Price: ${seller['price']:.8f}")
            print(f"   🕐 Time: {formatted_date}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    
    finally:
        # Logout
        print("\n🔓 Logging out...")
        auth.logout()

if __name__ == "__main__":
    main()