import requests


class CryptoHandler:
    def __init__(self):
        self.coins = []
        self.currency = "usd"

    def calculate_value(self, amount, price):
        return amount * price

    def get_markets(self, force=False, currency="usd", limit=50):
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
        return coins

    def find_coin(self, coins, name):
        pass

    def convert(self, source, target, amount):
        pass

    def get_history(self, coin_id, days):
        pass
