"""Connect frontend routes to the shared price functions."""

from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.responses import JSONResponse

from cryptohandler import CoinGeckoError, CryptoHandler

FIAT_NAMES = {
    "usd": "US dollar",
    "eur": "Euro",
    "sek": "Swedish krona",
}

app = FastAPI()
handler = CryptoHandler()


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def name_for(code):
    return FIAT_NAMES.get(code, code.upper())


@app.exception_handler(ValueError)
def user_error(_request, error):
    """Return HTTP 400 with a detail message for invalid input."""
    return JSONResponse({"detail": str(error)}, status_code=400)


@app.exception_handler(CoinGeckoError)
def price_error(_request, error):
    """Return HTTP 502 with a detail message when CoinGecko fails."""
    return JSONResponse({"detail": str(error)}, status_code=502)


@app.get("/api/markets")
def markets(force: bool = False):
    """Return the top 50 coins in the shape MarketResponse expects."""
    coins = handler.get_markets(force=force)
    return {
        "coins": coins,
        "currency": "usd",
        "updatedAt": now_iso(),
        "stale": False,
    }


@app.get("/api/convert")
def convert(source: str, target: str, amount: float):
    """Return the conversion in the shape ConvertResponse expects."""
    result = handler.convert(source, target, amount)
    rate = handler.convert(source, target, 1)
    return {
        "sourceCode": source.upper(),
        "targetCode": target.upper(),
        "sourceName": name_for(source.lower()),
        "targetName": name_for(target.lower()),
        "amount": amount,
        "result": result,
        "rate": rate,
        "updatedAt": now_iso(),
        "stale": False,
    }


@app.get("/api/history/{coin}")
def history(coin: str, days: int = 7):
    """Return the history in the shape HistoryResponse expects."""
    return handler.get_history(coin, days)
