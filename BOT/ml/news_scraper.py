import aiohttp
import asyncio
import logging
import ssl
from bs4 import BeautifulSoup
from typing import List, Dict

logger = logging.getLogger(__name__)

class NewsScraper:
    def __init__(self):
        # Using CoinDesk RSS feed as a generic source
        self.rss_url = "https://www.coindesk.com/arc/outboundfeeds/rss/"

    async def fetch_latest_news(self, limit: int = 5) -> List[Dict]:
        """
        Fetch latest news headlines.
        Returns list of {title, link, published}
        """
        try:
            # Create SSL context with certifi
            import certifi
            ssl_context = ssl.create_default_context(cafile=certifi.where())
            
            connector = aiohttp.TCPConnector(ssl=ssl_context)
            async with aiohttp.ClientSession(connector=connector) as session:
                async with session.get(self.rss_url) as response:
                    if response.status != 200:
                        logger.error(f"Failed to fetch news: {response.status}")
                        return []
                    
                    content = await response.text()
                    soup = BeautifulSoup(content, 'xml')
                    items = soup.find_all('item')
                    
                    news = []
                    for item in items[:limit]:
                        news.append({
                            'title': item.title.text,
                            'link': item.link.text,
                            'pubDate': item.pubDate.text
                        })
                    return news
        except Exception as e:
            logger.error(f"Error fetching news: {e}")
            return []
