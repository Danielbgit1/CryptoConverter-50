import { useEffect, useState } from "react";
import { isFiat } from "./currencies";
import { useMarkets } from "./hooks/useMarkets";
import { scrollToSection, useSmoothScroll } from "./hooks/useSmoothScroll";
import { SiteHeader } from "./components/SiteHeader";
import { Hero } from "./components/Hero";
import { Converter } from "./components/Converter";
import { MarketTable } from "./components/MarketTable";
import { HistoryChart } from "./components/HistoryChart";
import { SiteFooter } from "./components/SiteFooter";
import { Refresh } from "./components/Icons";
import { useScrollcraft } from "./hooks/useScrollcraft";

export default function App() {
  useSmoothScroll();
  useScrollcraft();

  const markets = useMarkets();
  const [source, setSource] = useState("usd");
  const [target, setTarget] = useState("bitcoin");
  const [chartCoin, setChartCoin] = useState("bitcoin");

  useEffect(() => {
    if (markets.coins.length === 0) return;

    const exists = (id: string) =>
      isFiat(id) || markets.coins.some((coin) => coin.id === id);

    if (!exists(target)) setTarget(markets.coins[0].id);
    if (!exists(source)) setSource("usd");
    if (!markets.coins.some((coin) => coin.id === chartCoin)) {
      setChartCoin(markets.coins[0].id);
    }
  }, [markets.coins, source, target, chartCoin]);

  const handleSourceChange = (id: string) => {
    if (id === target) setTarget(source === id ? "usd" : source);
    setSource(id);
  };

  const handleTargetChange = (id: string) => {
    if (id === source) setSource(target === id ? "usd" : target);
    setTarget(id);
  };

  const useCoinInConverter = (id: string) => {
    setSource(id);
    if (target === id) setTarget("usd");
    scrollToSection("vaxla");
  };

  const showInChart = (id: string) => {
    setChartCoin(id);
    scrollToSection("historik");
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteHeader
        updatedAt={markets.updatedAt}
        stale={markets.stale || Boolean(markets.error)}
        refreshing={markets.refreshing}
        onRefresh={markets.refresh}
      />

      <main id="main">
        {(markets.error || markets.stale) && (
          <div className="status-banner" role="status">
            <div className="shell status-banner__inner">
              <span className="status-banner__dot" aria-hidden="true" />
              <p>
                {markets.stale
                  ? "CoinGecko did not respond. Showing the last available prices."
                  : "Could not update prices."}
                {markets.error ? ` ${markets.error}` : ""}
              </p>
              <button
                type="button"
                className="status-banner__retry"
                onClick={markets.refresh}
                disabled={markets.refreshing}
              >
                <Refresh size={14} />
                Try again
              </button>
            </div>
          </div>
        )}

        <Hero
          coins={markets.coins}
          updatedAt={markets.updatedAt}
          stale={markets.stale}
          loading={markets.loading}
          error={markets.error}
          onPick={useCoinInConverter}
        />

        <section className="section section--converter" id="vaxla" data-sc-act="flow">
          <div className="shell">
            <header className="section-head" data-sc-in="">
              <h2 className="section-title">Converter</h2>
              <p className="section-lede">
                Choose two currencies and enter an amount.
              </p>
            </header>

            <Converter
              coins={markets.coins}
              source={source}
              target={target}
              onSourceChange={handleSourceChange}
              onTargetChange={handleTargetChange}
            />
          </div>
        </section>

        <section className="section section--market" id="marknad" data-sc-act="flow">
          <div
            className="market-light"
            data-sc-reveal="left"
            data-sc-reveal-at="0.04 0.20"
            aria-hidden="true"
          />
          <div className="shell">
            <header className="section-head">
              <h2 className="section-title">Market</h2>
              <p className="section-lede">
                The top 50 cryptocurrencies by market cap. Sort by any
                column or search by symbol. Select a coin to view
                its price history.
              </p>
            </header>

            <MarketTable
              coins={markets.coins}
              loading={markets.loading || markets.refreshing}
              error={markets.error}
              selectedCoin={chartCoin}
              onSelect={showInChart}
              onConvert={useCoinInConverter}
              onRetry={markets.refresh}
            />
          </div>
        </section>

        <section className="section section--history" id="historik" data-sc-act="flow">
          <div className="shell">
            <header className="section-head">
              <h2 className="section-title">Price history</h2>
              <p className="section-lede">
                Choose a coin and a date range to see how its price changed.
              </p>
            </header>

            <HistoryChart
              coins={markets.coins}
              coinId={chartCoin}
              onCoinChange={setChartCoin}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
