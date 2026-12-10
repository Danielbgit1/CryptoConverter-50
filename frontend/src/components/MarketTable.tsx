import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  formatCompactUsd,
  formatPercent,
  formatUsd,
} from "../format";
import type { Coin } from "../types";
import { ArrowDownUp, ArrowUpRight, ChevronDown, Close, Refresh, Search } from "./Icons";
import { CoinIcon } from "./CoinIcon";
import { Sparkline } from "./Sparkline";

type SortKey =
  | "rank"
  | "name"
  | "price"
  | "change24h"
  | "change7d"
  | "marketCap"
  | "volume24h";

type Sort = { key: SortKey; direction: 1 | -1 };

type MarketTableProps = {
  coins: Coin[];
  loading: boolean;
  error: string | null;
  selectedCoin: string;
  onSelect: (id: string) => void;
  onConvert: (id: string) => void;
  onRetry: () => void;
};

const headers: { key: SortKey; label: string; className?: string }[] = [
  { key: "rank", label: "#", className: "col-rank" },
  { key: "name", label: "Currency" },
  { key: "price", label: "Price", className: "col-price" },
  { key: "change24h", label: "24h", className: "col-change" },
  { key: "change7d", label: "7 days", className: "col-trend" },
  { key: "marketCap", label: "Market cap", className: "col-cap" },
  { key: "volume24h", label: "24h volume", className: "col-volume" },
];

export function MarketTable({
  coins,
  loading,
  error,
  selectedCoin,
  onSelect,
  onConvert,
  onRetry,
}: MarketTableProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "rank", direction: 1 });

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matching = needle
      ? coins.filter((coin) =>
          `${coin.name} ${coin.symbol} ${coin.id}`
            .toLowerCase()
            .includes(needle),
        )
      : coins.slice();

    return matching.sort((a, b) => {
      const left = a[sort.key];
      const right = b[sort.key];
      const comparison =
        typeof left === "string" && typeof right === "string"
          ? left.localeCompare(right, "sv")
          : Number(left) - Number(right);

      return comparison * sort.direction;
    });
  }, [coins, query, sort]);

  const toggleSort = (key: SortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 1 ? -1 : 1 }
        : { key, direction: key === "rank" || key === "name" ? 1 : -1 },
    );
  };

  const ariaSort = (key: SortKey) =>
    sort.key === key
      ? sort.direction === 1
        ? ("ascending" as const)
        : ("descending" as const)
      : ("none" as const);

  return (
    <div className="market">
      <div className="market__toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or symbol"
            aria-label="Search currencies"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className="search-field__clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <Close size={14} />
            </button>
          )}
        </div>

        <p className="market__count" aria-live="polite">
          {filtered.length} of {coins.length} currencies
        </p>

        <button
          type="button"
          className="button button--ghost button--small market__refresh"
          onClick={onRetry}
          disabled={loading}
        >
          <Refresh size={15} className={loading ? "is-spinning" : undefined} />
          Refresh
        </button>
      </div>

      {error && coins.length === 0 ? (
        <div className="panel-error">
          <p>{error}</p>
          <button type="button" className="button button--ghost" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="market-table">
            <caption className="sr-only">
              Prices, trends, and market caps in USD for the top 50 cryptocurrencies.
            </caption>
            <thead>
              <tr>
                {headers.map((header) => (
                  <th
                    key={header.key}
                    scope="col"
                    className={header.className}
                    aria-sort={ariaSort(header.key)}
                  >
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => toggleSort(header.key)}
                    >
                      {header.label}
                      <ChevronDown
                        size={13}
                        className={`sort-button__icon ${
                          sort.key === header.key ? "is-active" : ""
                        } ${sort.direction === 1 ? "is-asc" : ""}`.trim()}
                      />
                    </button>
                  </th>
                ))}
                <th scope="col" className="col-action">
                  <span className="sr-only">Convert</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {coins.length === 0 && loading
                ? [0, 1, 2, 3, 4, 5, 6, 7].map((row) => (
                    <tr key={row} className="market-row market-row--skeleton">
                      <td className="col-rank">
                        <span className="skeleton skeleton--tiny" />
                      </td>
                      <td>
                        <span className="skeleton skeleton--coin" />
                      </td>
                      <td className="col-price">
                        <span className="skeleton skeleton--cell" />
                      </td>
                      <td className="col-change">
                        <span className="skeleton skeleton--cell" />
                      </td>
                      <td className="col-trend">
                        <span className="skeleton skeleton--spark" />
                      </td>
                      <td className="col-cap">
                        <span className="skeleton skeleton--cell" />
                      </td>
                      <td className="col-volume">
                        <span className="skeleton skeleton--cell" />
                      </td>
                      <td className="col-action" />
                    </tr>
                  ))
                : filtered.map((coin, index) => (
                    <motion.tr
                      key={coin.id}
                      className="market-row"
                      data-selected={coin.id === selectedCoin ? "" : undefined}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min(index * 0.012, 0.18),
                        ease: [0.23, 1, 0.32, 1],
                      }}
                    >
                      <td className="col-rank market-row__rank">
                        {coin.rank || index + 1}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="market-row__name"
                          onClick={() => onSelect(coin.id)}
                          aria-label={`Show ${coin.name} on the chart`}
                        >
                          <CoinIcon coin={coin} size={30} />
                          <span className="market-row__id">
                            <span className="market-row__coin">{coin.name}</span>
                            <span className="market-row__symbol">
                              {coin.symbol.toUpperCase()}
                            </span>
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="market-row__go"
                          />
                        </button>
                      </td>
                      <td className="col-price num">{formatUsd(coin.price)}</td>
                      <td className="col-change num">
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
                      </td>
                      <td className="col-trend">
                        <div className="trend-cell">
                          <Sparkline
                            data={coin.sparkline}
                            positive={coin.change7d >= 0}
                            width={78}
                            height={26}
                          />
                          <span
                            className={`delta ${
                              coin.change7d >= 0 ? "is-up" : "is-down"
                            }`}
                          >
                            {formatPercent(coin.change7d)}
                          </span>
                        </div>
                      </td>
                      <td className="col-cap num muted">
                        {formatCompactUsd(coin.marketCap)}
                      </td>
                      <td className="col-volume num muted">
                        {formatCompactUsd(coin.volume24h)}
                      </td>
                      <td className="col-action">
                        <button
                          type="button"
                          className="icon-button market-row__convert"
                          onClick={() => onConvert(coin.id)}
                          aria-label={`Convert ${coin.name}`}
                          title={`Convert ${coin.name}`}
                        >
                          <ArrowDownUp size={15} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}

              {filtered.length === 0 && coins.length > 0 && (
                <tr>
                  <td className="market-table__empty" colSpan={8}>
                    No currencies match “{query}”. Try another search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}