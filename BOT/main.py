import requests
import json
from typing import Optional, Dict, Any
from services.auth import AuthAPI
from services.users import UserAPI
from services.solana import SolanaAPI


def main():
    """Main function demonstrating API usage with service classes"""
    
    BASE_URL = "http://localhost:3000"
    
    # Initialize APIs
    auth_api = AuthAPI(base_url=BASE_URL)
    user_api = UserAPI(base_url=BASE_URL)
    solana_api = SolanaAPI(base_url=BASE_URL)
    
    try:
        print("=" * 80)
        print("CRYPTO TRADING BOT - API CLIENT")
        print("=" * 80)
        print()
        
        # ==================== AUTHENTICATION ====================
        
        print("🔐 Logging in...")
        login_response = auth_api.login(
            email="cgtygrss@gmail.com",
            password="cagatay479"
        )
        print(f"Logged in as: {login_response['data']['user']['name']}")
        print(f"Role: {login_response['data']['user']['role']}")
        print(f"Email: {login_response['data']['user']['email']}")
        print()
        
        # Set token for other APIs
        user_api.set_token(auth_api.get_access_token())
        solana_api.set_token(auth_api.get_access_token())
        
        # ==================== CURRENT USER INFO ====================
        
        print("👤 Getting current user profile...")
        current_user = user_api.get_current_user()
        print(f"ID: {current_user['data']['_id']}")
        print(f"Name: {current_user['data']['name']}")
        print(f"Email: {current_user['data']['email']}")
        print(f"Role: {current_user['data']['role']}")
        print(f"Active: {current_user['data']['isActive']}")
        print(f"Email Verified: {current_user['data']['isEmailVerified']}")
        print()
        
        # ==================== USER STATISTICS (Admin only) ====================
        
        if login_response['data']['user']['role'] == 'admin':
            print("📊 Getting user statistics...")
            try:
                stats = user_api.get_user_stats()
                print(f"Total Users: {stats['data']['total']}")
                print(f"Active Users: {stats['data']['active']}")
                print(f"Verified Users: {stats['data']['verified']}")
                print(f"Inactive Users: {stats['data']['inactive']}")
                print("Users by Role:")
                for role, count in stats['data']['byRole'].items():
                    print(f"  - {role.capitalize()}: {count}")
                print()
            except Exception as e:
                print(f"Could not fetch user statistics: {str(e)}")
                print()
        
        # ==================== GET ALL USERS ====================
        
        print("👥 Fetching all users (page 1)...")
        try:
            users_response = user_api.get_all_users(
                page=1,
                limit=10,
                order='desc'
            )
            
            print(f"✅ Total users: {users_response['data']['pagination']['total']}")
            print(f"📄 Page: {users_response['data']['pagination']['page']} of {users_response['data']['pagination']['total']}")
            print()
            
            # Display users
            print("Users:")
            print("-" * 80)
            for user in users_response['data']['users']:
                print(f"ID: {user['_id']}")
                print(f"Name: {user['name']}")
                print(f"Email: {user['email']}")
                print(f"Role: {user['role']}")
                print(f"Active: {user['isActive']}")
                print(f"Email Verified: {user['isEmailVerified']}")
                print(f"Created: {user['createdAt']}")
                print("-" * 80)
            print()
        except Exception as e:
            print(f"Could not fetch users: {str(e)}")
            print()
        
        # ==================== SEARCH USERS ====================
        
        print("🔍 Searching for users with 'test' in name or email...")
        try:
            search_response = user_api.search_users("test", limit=5)
            print(f"Found {search_response['data']['count']} users")
            for user in search_response['data']['users']:
                print(f"  - {user['name']} ({user['email']})")
            print()
        except Exception as e:
            print(f"Could not search users: {str(e)}")
            print()
        
        # ==================== FILTER BY ROLE ====================
        
        print("👨‍💼 Fetching only admin users...")
        try:
            admin_response = user_api.get_admins(limit=5)
            print(f"Found {len(admin_response['data']['users'])} admin users")
            for user in admin_response['data']['users']:
                print(f"  - {user['name']} ({user['email']})")
            print()
        except Exception as e:
            print(f"Could not fetch admin users: {str(e)}")
            print()
        
        # ==================== FILTER BY ACTIVE STATUS ====================
        
        print("✅ Fetching only active users...")
        try:
            active_response = user_api.get_active_users(limit=5)
            print(f"Found {len(active_response['data']['users'])} active users")
            for user in active_response['data']['users']:
                print(f"  - {user['name']} ({user['email']})")
            print()
        except Exception as e:
            print(f"Could not fetch active users: {str(e)}")
            print()
        
        # ==================== FILTER BY EMAIL VERIFICATION ====================
        
        print("📧 Fetching only verified users...")
        try:
            verified_response = user_api.get_verified_users(limit=5)
            print(f"Found {len(verified_response['data']['users'])} verified users")
            for user in verified_response['data']['users']:
                print(f"  - {user['name']} ({user['email']})")
            print()
        except Exception as e:
            print(f"Could not fetch verified users: {str(e)}")
            print()
        
        # ==================== SOLANA BLOCKCHAIN INFO ====================
        
        print("🌐 SOLANA BLOCKCHAIN OPERATIONS")
        print("-" * 80)
        
        # Get blockchain info
        print("⛓️ Getting blockchain info...")
        try:
            blockchain_info = solana_api.get_blockchain_info()
            print(f"Network: {blockchain_info['data']['network']}")
            print(f"RPC Endpoint: {blockchain_info['data']['rpcEndpoint']}")
            print(f"Current Slot: {blockchain_info['data']['currentSlot']:,}")
            print(f"Version: {blockchain_info['data']['version']}")
            print()
        except Exception as e:
            print(f"Could not fetch blockchain info: {str(e)}")
            print()
        
        # Get SOL supply
        print("📊 Getting SOL supply info...")
        try:
            supply = solana_api.get_supply()
            print(f"Total Supply: {supply['data']['total']:,.2f} SOL")
            print(f"Circulating: {supply['data']['circulating']:,.2f} SOL")
            print(f"Non-Circulating: {supply['data']['nonCirculating']:,.2f} SOL")
            print()
        except Exception as e:
            print(f"Could not fetch supply info: {str(e)}")
            print()
        
        # Example Solana address operations
        test_address = "DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK"
        
        print(f"🔍 Validating Solana address: {test_address[:30]}...")
        try:
            validation = solana_api.validate_address(test_address)
            print(f"Valid: {validation['data']['isValid']}")
            print()
            
            if validation['data']['isValid']:
                # Get balance
                print(f"💰 Getting balance for address...")
                try:
                    balance = solana_api.get_balance(test_address)
                    print(f"Balance: {balance['data']['balance']} SOL")
                    print(f"Lamports: {balance['data']['lamports']:,}")
                except Exception as e:
                    print(f"Could not fetch balance: {str(e)}")
                print()
                
                # Get token accounts
                print(f"🪙 Getting token accounts...")
                try:
                    tokens = solana_api.get_token_accounts(test_address)
                    print(f"Found {tokens['data']['count']} token accounts")
                    for i, token in enumerate(tokens['data']['tokenAccounts'][:3], 1):
                        print(f"  {i}. Mint: {token.get('mint', 'N/A')[:20]}...")
                        print(f"     Balance: {token.get('amount', 0)}")
                except Exception as e:
                    print(f"Could not fetch token accounts: {str(e)}")
                print()
                
                # Get transaction history
                print(f"📜 Getting transaction history...")
                try:
                    transactions = solana_api.get_transaction_history(test_address, limit=5)
                    print(f"Found {transactions['data']['count']} recent transactions")
                    for i, tx in enumerate(transactions['data']['transactions'][:3], 1):
                        print(f"  {i}. Signature: {tx.get('signature', 'N/A')[:30]}...")
                        print(f"     Slot: {tx.get('slot', 'N/A')}")
                except Exception as e:
                    print(f"Could not fetch transactions: {str(e)}")
                print()
        except Exception as e:
            print(f"Could not validate address: {str(e)}")
            print()
        
        # ==================== LOGOUT ====================
        
        print("🚪 Logging out...")
        auth_api.logout()
        print()
        
        print("=" * 80)
        print("✅ ALL OPERATIONS COMPLETED SUCCESSFULLY!")
        print("=" * 80)
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()