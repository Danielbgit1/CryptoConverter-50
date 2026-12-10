import { formatClock, formatPercent, formatUsd } from "../format";
import { scrollToSection } from "../hooks/useSmoothScroll";
import type { Coin } from "../types";
import { ArrowDownUp, ArrowRight } from "./Icons";
import { CoinIcon } from "./CoinIcon";
import { Sparkline } from "./Sparkline";

type HeroProps = {
  coins: Coin[];
  updatedAt: string | null;
  stale: boolean;
  loading: boolean;
  error: string | null;
  onPick: (coinId: string) => void;
};

export function Hero({
  coins,
  updatedAt,
  stale,
  loading,
  error,
  onPick,
}: HeroProps) {
  const featured = coins.slice(0, 4);
  const bitcoin = coins.find((coin) => coin.id === "bitcoin");

  return (
    <section className="hero" id="top" data-sc-act="flow">
      <div className="hero__frame">
        <div className="hero__atmosphere" aria-hidden="true">
          <div className="hero__glow" />
          <div className="hero__grid" />
          {bitcoin && bitcoin.sparkline?.length > 1 && (
            <div className="hero__trace">
              <Sparkline
                data={bitcoin.sparkline}
                width={1440}
                height={520}
                positive={bitcoin.change7d >= 0}
              />
            </div>
          )}
        </div>

        <div className="shell hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Prices from CoinGecko
            </p>

            <h1 className="hero__title">
              Crypto prices,
              <span className="hero__line">live.</span>
            </h1>

            <p className="hero__lede">
              Follow the top 50 cryptocurrencies and convert between crypto, USD,
              EUR and SEK.
            </p>

            <div className="hero__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={() => scrollToSection("vaxla")}
              >
                Convert now
                <ArrowDownUp size={17} />
              </button>
              <a
                className="button button--ghost"
                href="#marknad"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection("marknad");
                }}
              >
                View market
                <ArrowRight size={16} />
              </a>
            </div>
          </div>

          <div className="hero__stage">
            <div className="hero__tape">
              <div className="tape__head">
                <span className="tape__label">Top cryptocurrencies</span>
                <span className="tape__time">
                  {updatedAt
                    ? `${stale ? "Last updated" : "Updated"} ${formatClock(updatedAt)}`
                    : "Loading prices"}
                </span>
              </div>

              {loading && featured.length === 0 ? (
                <ul className="tape__list" aria-hidden="true">
                  {[0, 1, 2, 3].map((item) => (
                    <li key={item} className="tape-row tape-row--skeleton">
                      <span className="skeleton skeleton--icon" />
                      <span className="skeleton skeleton--name" />
                      <span className="skeleton skeleton--spark" />
                      <span className="skeleton skeleton--price" />
                    </li>
                  ))}
                </ul>
              ) : error && featured.length === 0 ? (
                <div className="tape__error">
                  <p>Could not load prices.</p>
                  <p className="muted">
                    Start the backend and reload the page.
                  </p>
                </div>
              ) : (
                <ul className="tape__list">
                  {featured.map((coin) => (
                    <li key={coin.id}>
                      <button
                        type="button"
                        className="tape-row"
                        onClick={() => onPick(coin.id)}
                        aria-label={`Convert ${coin.name}`}
                      >
                        <CoinIcon coin={coin} size={30} />
                        <span className="tape-row__id">
                          <span className="tape-row__name">{coin.name}</span>
                          <span className="tape-row__symbol">
                            {coin.symbol.toUpperCase()}
                          </span>
                        </span>
                        <Sparkline
                          data={coin.sparkline}
                          positive={coin.change7d >= 0}
                          width={68}
                          height={26}
                        />
                        <span className="tape-row__numbers">
                          <span className="tape-row__price">
                            {formatUsd(coin.price)}
                          </span>
                          {coin.change24h === null ? (
                            <span className="delta">–</span>
                          ) : (
                            <span
                              className={`delta ${
                                coin.change24h >= 0 ? "is-up" : "is-down"
                              }`}
                            >
                              {formatPercent(coin.change24h)}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className="tape__hint">
                {featured.length > 0
                  ? "Select a coin to open it in the converter."
                  : "Prices refresh automatically when the connection returns."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}