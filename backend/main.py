from cryptohandler import CryptoHandler


def show_coins(handler):
    coins = handler.get_markets()
    for coin in coins:
        print(
            f"{coin['rank']}. {coin['name']} ({coin['symbol'].upper()}) {coin['price']}"
        )


def convert_money(handler):
    source = input("From currency (for example bitcoin or usd): ")
    target = input("To currency (for example ethereum or eur): ")
    amount = float(input("Amount: "))
    result = handler.convert(source, target, amount)
    print(f"{amount} {source.upper()} = {result} {target.upper()}")


def show_history():
    pass


def run_menu():
    pass


def main():
    handler = CryptoHandler()


if __name__ == "__main__":
    main()
