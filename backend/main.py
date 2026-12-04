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


def run_menu(handler):
    while True:
        print("1. Show coins")
        print("2. Convert currency")
        print("3. Show price history")
        print("0. Quit")
        choice = input("Choose an option: ")

        if choice == "1":
            show_coins(handler)
        elif choice == "2":
            convert_money(handler)
        elif choice == "3":
            show_history()
        elif choice == "0":
            break
        else:
            print("Please choose 0, 1, 2 or 3.")


def main():
    handler = CryptoHandler()
    run_menu(handler)


if __name__ == "__main__":
    main()
