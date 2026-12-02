from cryptohandler import CryptoHandler


def show_coins():
    pass


def convert_money():
    pass


def show_history():
    pass


def run_menu():
    pass


def main():
    handler = CryptoHandler()
    coins = handler.get_markets()
    print(coins[0])


if __name__ == "__main__":
    main()
