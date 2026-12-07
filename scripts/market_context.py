import datetime as dt
import feedparser
import yfinance as yf

NEWS_FEEDS = [
    "https://news.google.com/rss/search?q=NIFTY+OR+Sensex+OR+SEBI+algo+trading+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
]

def get_live_market_context() -> dict:
    headlines = []
    for url in NEWS_FEEDS:
        feed = feedparser.parse(url)
        for entry in feed.entries[:3]:
            headlines.append(entry.title)

    nifty = yf.Ticker("^NSEI").history(period="5d")
    vix = yf.Ticker("^INDIAVIX").history(period="5d")

    nifty_pct = ((nifty["Close"].iloc[-1] / nifty["Close"].iloc[-2]) - 1) * 100
    vix_val = vix["Close"].iloc[-1]

    return {
        "date": dt.date.today().isoformat(),
        "nifty_change_pct": round(float(nifty_pct), 2),
        "india_vix": round(float(vix_val), 2),
        "is_high_volatility": abs(nifty_pct) >= 1.2 or vix_val >= 16.0,
        "headlines": headlines[:5],
    }

def get_compliant_historical_sma(symbol="^NSEI", years=10, lag_days=31) -> list:
    end_date = dt.date.today() - dt.timedelta(days=lag_days)
    start_date = end_date - dt.timedelta(days=365 * years)
    df = yf.download(symbol, start=start_date, end=end_date, interval="1mo", progress=False)
    return [round(float(x), 2) for x in df["Close"].dropna().tail(40).values.flatten()]
