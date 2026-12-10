import time
from datetime import datetime, timezone

import requests

CACHE_SECONDS = 60


class CoinGeckoError(Exception):
    pass


class CryptoHandler:
    def __init__(self):
        self.cache = {}

    def calculate_value(self, amount, price):
        return amount * price

    def get_markets(self, force=False, currency="usd", limit=50):
        now = time.time()
        cached = self.cache.get(currency)

        if not force and cached is not None:
            saved_at, coins = cached
            if now - saved_at < CACHE_SECONDS:
                return coins

        try:
            response = requests.get(
                "https://api.coingecko.com/api/v3/coins/markets",
                params={
                    "vs_currency": currency,
                    "per_page": limit,
                    "price_change_percentage": "24h,7d",
                    "sparkline": "true",
                },
                timeout=10,
            )
        except requests.exceptions.RequestException as error:
            raise CoinGeckoError("Could not reach CoinGecko") from error

        data = response.json()
        coins = []
        for item in data:
            price = item["current_price"]
            coins.append(
                {
                    "id": item["id"],
                    "symbol": item["symbol"],
                    "name": item["name"],
                    "image": item["image"],
                    "price": price,
                    "change24h": item["price_change_percentage_24h_in_currency"],
                    "change7d": item["price_change_percentage_7d_in_currency"],
                    "marketCap": item["market_cap"],
                    "volume24h": item["total_volume"],
                    "rank": item["market_cap_rank"],
                    "sparkline": item["sparkline_in_7d"]["price"],
                }
            )

        self.cache[currency] = (now, coins)
        return coins

    def find_coin(self, coins, name):
        needle = name.lower()

        for coin in coins:
            if coin["id"].lower() == needle:
                return coin

        for coin in coins:
            name_match = coin["name"].lower() == needle
            symbol_match = coin["symbol"].lower() == needle
            if name_match or symbol_match:
                return coin

        return None

    def convert(self, source, target, amount):
        fiats = ("usd", "eur", "sek")

        if source in fiats and target in fiats:
            raise ValueError("Fiat to fiat conversion is not supported yet")

        price_currency = "usd"
        if source in ("eur", "sek"):
            price_currency = source
        elif target in ("eur", "sek"):
            price_currency = target

        coins = self.get_markets(currency=price_currency)

        if source in fiats:
            source_price = 1
        else:
            source_coin = self.find_coin(coins, source)
            if source_coin is None:
                raise ValueError(f"Could not find coin: {source}")
            source_price = source_coin["price"]

        if target in fiats:
            target_price = 1
        else:
            target_coin = self.find_coin(coins, target)
            if target_coin is None:
                raise ValueError(f"Could not find coin: {target}")
            target_price = target_coin["price"]

        value = self.calculate_value(amount, source_price)
        return value / target_price

    def get_history(self, coin_id, days):
        coins = self.get_markets()
        coin = self.find_coin(coins, coin_id)
        if coin is None:
            raise ValueError(f"Could not find coin: {coin_id}")

        try:
            response = requests.get(
                f"https://api.coingecko.com/api/v3/coins/{coin['id']}/market_chart",
                params={
                    "vs_currency": "usd",
                    "days": days,
                },
                timeout=10,
            )
        except requests.exceptions.RequestException as error:
            raise CoinGeckoError("Could not reach CoinGecko") from error

        data = response.json()
        if "prices" not in data:
            raise ValueError(f"Could not find coin: {coin_id}")

        points = []
        for pair in data["prices"]:
            points.append(
                {
                    "t": pair[0],
                    "price": pair[1],
                }
            )

        prices = [point["price"] for point in points]
        first = prices[0]
        last = prices[-1]
        stats = {
            "high": max(prices),
            "low": min(prices),
            "first": first,
            "last": last,
            "changePct": (last - first) / first * 100,
        }

        return {
            "coinId": coin["id"],
            "symbol": coin["symbol"],
            "name": coin["name"],
            "days": days,
            "currency": "usd",
            "points": points,
            "stats": stats,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
