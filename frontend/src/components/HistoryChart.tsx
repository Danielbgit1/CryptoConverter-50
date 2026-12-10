import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  clamp,
  formatChartDay,
  formatClock,
  formatDay,
  formatPercent,
  formatPrice,
  formatUsd,
} from "../format";
import { useHistory } from "../hooks/useHistory";
import type { Coin, PricePoint } from "../types";
import { CoinSelect } from "./CoinSelect";
import { Refresh } from "./Icons";

type HistoryChartProps = {
  coins: Coin[];
  coinId: string;
  onCoinChange: (id: string) => void;
};

const ranges = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
];

const padding = { top: 20, right: 78, bottom: 34, left: 4 };

function nearestIndex(points: PricePoint[], time: number): number {
  let low = 0;
  let high = points.length - 1;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (points[middle].t < time) low = middle + 1;
    else high = middle;
  }

  if (low > 0 && Math.abs(points[low - 1].t - time) < Math.abs(points[low].t - time)) {
    return low - 1;
  }

  return low;
}

export function HistoryChart({
  coins,
  coinId,
  onCoinChange,
}: HistoryChartProps) {
  const [days, setDays] = useState(30);
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(880);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { data, loading, error, retry } = useHistory(coinId, days);

  useEffect(() => {
    setHover(null);
  }, [coinId, days]);

  const height = width < 560 ? 264 : 344;
  const plotWidth = Math.max(10, width - padding.left - padding.right);
  const plotHeight = height - padding.top - padding.bottom;

  const geometry = useMemo(() => {
    if (!data || data.points.length < 2) return null;

    const points = data.points;
    const first = points[0].t;
    const last = points[points.length - 1].t;
    const span = last - first || 1;

    const prices = points.map((point) => point.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const breathing = (max - min || max * 0.02 || 1) * 0.1;
    const low = Math.max(0, min - breathing);
    const high = max + breathing;

    const x = (time: number) =>
      padding.left + ((time - first) / span) * plotWidth;
    const y = (price: number) =>
      padding.top + (1 - (price - low) / (high - low || 1)) * plotHeight;

    const line = points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${x(point.t).toFixed(2)},${y(point.price).toFixed(2)}`,
      )
      .join(" ");

    const area = `${line} L${x(last).toFixed(2)},${(
      padding.top + plotHeight
    ).toFixed(2)} L${x(first).toFixed(2)},${(
      padding.top + plotHeight
    ).toFixed(2)} Z`;

    const grid = [0, 0.25, 0.5, 0.75, 1].map((step) => ({
      price: high - step * (high - low),
      y: padding.top + step * plotHeight,
    }));

    const ticks = [0, 0.33, 0.66, 1].map((step) => {
      const time = first + step * span;
      return { time, x: x(time) };
    });

    return { points, x, y, line, area, grid, ticks, low, high };
  }, [data, plotHeight, plotWidth]);

  const hasChart = Boolean(geometry);

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(280, entry.contentRect.width));
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasChart]);

  const hoverPoint =
    geometry && hover !== null ? geometry.points[hover] ?? null : null;
  const hoverX = hoverPoint && geometry ? geometry.x(hoverPoint.t) : 0;
  const hoverY = hoverPoint && geometry ? geometry.y(hoverPoint.price) : 0;

  const selectedCoin = coins.find((coin) => coin.id === coinId);
  const change = data?.stats.changePct ?? 0;
  const readout = hoverPoint
    ? { date: formatDay(hoverPoint.t), price: formatUsd(hoverPoint.price) }
    : data
      ? { date: "Latest", price: formatUsd(data.stats.last) }
      : { date: "Latest", price: "–" };

  const onPointerMove = (event: ReactPointerEvent<SVGRectElement>) => {
    if (!geometry) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const local = clamp(event.clientX - rect.left, 0, rect.width);
    const ratio = local / (rect.width || 1);
    const first = geometry.points[0].t;
    const last = geometry.points[geometry.points.length - 1].t;
    const time = first + ratio * (last - first);

    setHover(nearestIndex(geometry.points, time));
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!geometry) return;

    const count = geometry.points.length;
    const current = hover ?? count - 1;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setHover(Math.max(0, current - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setHover(Math.min(count - 1, current + 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setHover(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setHover(count - 1);
    } else if (event.key === "Escape") {
      setHover(null);
    }
  };

  return (
    <div className="history">
      <div className="history__toolbar">
        <div className="history__coin">
          <span className="field-label">Currency</span>
          <CoinSelect
            coins={coins}
            value={coinId}
            onChange={onCoinChange}
            label="Coin for the price chart"
          />
        </div>

        <div className="range-tabs" role="group" aria-label="Time range">
          {ranges.map((range) => (
            <button
              key={range.days}
              type="button"
              className="range-tab"
              aria-pressed={days === range.days}
              onClick={() => setDays(range.days)}
            >
              {range.label}
            </button>
          ))}
        </div>

        <p className="history__updated">
          <span className={`dot ${loading ? "dot--loading" : ""}`} />
          {loading
            ? "Loading history"
            : data
              ? `Updated ${formatClock(data.updatedAt)}`
              : "No data"}
        </p>
      </div>

      <div className="chart-card">
        <div className="chart-card__head">
          <div>
            <h3 className="chart-card__title">
              {selectedCoin?.name ?? data?.name ?? "Price"}
              <span>{selectedCoin?.symbol.toUpperCase() ?? ""}</span>
            </h3>
            <p className="chart-card__meta">
              {ranges.find((range) => range.days === days)?.label} · USD
            </p>
          </div>

          <div className="chart-card__quote">
            <span className="chart-card__price">{readout.price}</span>
            <span
              className={`delta ${change >= 0 ? "is-up" : "is-down"}`}
            >
              {formatPercent(change)}
            </span>
          </div>
        </div>

        {error && !data ? (
          <div className="panel-error panel-error--chart">
            <p>{error}</p>
            <button type="button" className="button button--ghost" onClick={retry}>
              <Refresh size={15} />
              Try again
            </button>
          </div>
        ) : !data || !geometry ? (
          <div className="chart-skeleton" aria-hidden="true">
            <span className="skeleton skeleton--chart" />
          </div>
        ) : (
          <>
            <div
              className="chart"
              ref={wrapRef}
              tabIndex={0}
              role="group"
              aria-label={`Price chart for ${selectedCoin?.name ?? data.name}. Use the arrow keys to inspect a day.`}
              onKeyDown={onKeyDown}
            >
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="chart__svg"
                onPointerLeave={() => setHover(null)}
              >
                <defs>
                  <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      style={{ stopColor: "var(--accent)", stopOpacity: 0.18 }}
                    />
                    <stop
                      offset="100%"
                      style={{ stopColor: "var(--accent)", stopOpacity: 0 }}
                    />
                  </linearGradient>
                </defs>

                {geometry.grid.map((line) => (
                  <g key={line.y}>
                    <line
                      x1={padding.left}
                      x2={width - padding.right}
                      y1={line.y}
                      y2={line.y}
                      className="chart__grid"
                    />
                    <text
                      x={width - 10}
                      y={line.y + 4}
                      textAnchor="end"
                      className="chart__axis"
                    >
                      {formatPrice(line.price)}
                    </text>
                  </g>
                ))}

                <g className="chart__trace">
                  <path d={geometry.area} fill="url(#chart-fill)" />
                  <path d={geometry.line} className="chart__line" fill="none" />
                </g>

                {geometry.ticks.map((tick, index) => (
                  <text
                    key={tick.time}
                    x={tick.x}
                    y={height - 10}
                    textAnchor={
                      index === 0 ? "start" : index === geometry.ticks.length - 1 ? "end" : "middle"
                    }
                    className="chart__axis chart__axis--x"
                  >
                    {formatChartDay(tick.time)}
                  </text>
                ))}

                {hoverPoint && (
                  <g className="chart__hover" aria-hidden="true">
                    <line
                      x1={hoverX}
                      x2={hoverX}
                      y1={padding.top}
                      y2={padding.top + plotHeight}
                      className="chart__crosshair"
                    />
                    <line
                      x1={padding.left}
                      x2={width - padding.right}
                      y1={hoverY}
                      y2={hoverY}
                      className="chart__crosshair chart__crosshair--h"
                    />
                    <circle
                      cx={hoverX}
                      cy={hoverY}
                      r="4.5"
                      className="chart__dot"
                    />
                  </g>
                )}

                <rect
                  x={padding.left}
                  y={padding.top}
                  width={plotWidth}
                  height={plotHeight}
                  fill="transparent"
                  onPointerMove={onPointerMove}
                  onPointerDown={onPointerMove}
                  onPointerLeave={() => setHover(null)}
                  style={{ cursor: "crosshair", touchAction: "pan-y" }}
                />
              </svg>

              {hoverPoint && (
                <div
                  className="chart-tip"
                  style={{
                    left: clamp(hoverX, 90, Math.max(90, width - 90)),
                    top: 8,
                  }}
                >
                  <span className="chart-tip__date">
                    {formatDay(hoverPoint.t)}
                  </span>
                  <strong className="chart-tip__price">
                    {formatUsd(hoverPoint.price)}
                  </strong>
                </div>
              )}

              <p className="sr-only" aria-live="polite">
                {hoverPoint
                  ? `${formatDay(hoverPoint.t)}: ${formatUsd(hoverPoint.price)}`
                  : ""}
              </p>
            </div>

            <div className="ruler">
              <span className="ruler__mark" aria-hidden="true" />
              <span className="ruler__label">{readout.date}</span>
              <span className="ruler__value">{readout.price}</span>
              <span className="ruler__hint">
                Drag the chart or use the arrow keys
              </span>
            </div>

            <dl className="chart-stats">
              <div>
                <dt>High</dt>
                <dd>{formatUsd(data.stats.high)}</dd>
              </div>
              <div>
                <dt>Low</dt>
                <dd>{formatUsd(data.stats.low)}</dd>
              </div>
              <div>
                <dt>Change</dt>
                <dd className={change >= 0 ? "is-up" : "is-down"}>
                  {formatPercent(change)}
                </dd>
              </div>
              <div>
                <dt>Points</dt>
                <dd>{data.points.length}</dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </div>
  );
}
