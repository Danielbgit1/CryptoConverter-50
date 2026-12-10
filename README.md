CryptoConverter-50
A Python project that lists the top 50 cryptocurrencies converts amounts between currencies and shows price history. It gets market data from CoinGecko and runs in the terminal or in a browser.
Install on Windows
Install Python and Node.js then open PowerShell in the project folder and run the following.
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd --prefix frontend ci
Run the project
Browser Double-click start.cmd. The web app opens at localhost:5173. The API docs are at localhost:8000/docs.

Terminal — Run the command below or open backend/main.py in VS Code and select Run Python File with the project's .venv as the Python interpreter.
.\.venv\Scripts\python.exe backend/main.py
To try a conversion select 2 in the terminal menu and convert bitcoin to sek.