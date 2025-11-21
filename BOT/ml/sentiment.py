from textblob import TextBlob
import logging

logger = logging.getLogger(__name__)

class SentimentAnalyzer:
    def __init__(self):
        pass

    def analyze(self, text: str) -> float:
        """
        Analyze sentiment of text.
        Returns polarity score between -1.0 (Negative) and 1.0 (Positive).
        """
        try:
            blob = TextBlob(text)
            return blob.sentiment.polarity
        except Exception as e:
            logger.error(f"Error analyzing sentiment: {e}")
            return 0.0

    def get_recommendation(self, score: float) -> str:
        if score > 0.1:
            return "POSITIVE"
        elif score < -0.1:
            return "NEGATIVE"
        else:
            return "NEUTRAL"
