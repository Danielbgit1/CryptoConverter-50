import { useState } from "react";
import { FIATS, isFiat } from "../currencies";
import { formatAmount, formatClock } from "../format";
import { useConversion } from "../hooks/useConversion";
import type { Coin } from "../types";
import { ArrowDownUp } from "./Icons";
import { CoinSelect } from "./CoinSelect";
import CountUp from "../vendor/animation/CountUp";

type ConverterProps = {
  coins: Coin[];
  source: string;
  target: string;
  onSourceChange: (id: string) => void;
  onTargetChange: (id: string) => void;
};

function decimalsFor(value: number): number {
  if (value >= 1000) return 2;
  if (value >= 1) return 4;
  if (value >= 0.01) return 6;
  return 8;
}

export function Converter({
  coins,
  source,
  target,
  onSourceChange,
  onTargetChange,
}: ConverterProps) {
  const [amount, setAmount] = useState("100");
  const { data, loading, error } = useConversion(source, target, amount);

  const sourceIsFiat = isFiat(source);
  const targetIsFiat = isFiat(target);
  const sourceCoin = sourceIsFiat
    ? null
    : coins.find((coin) => coin.id === source);
  const targetCoin = targetIsFiat
    ? null
    : coins.find((coin) => coin.id === target);

  const sourceSymbol = sourceIsFiat
    ? FIATS[source].code
    : (sourceCoin?.symbol.toUpperCase() ?? "USD");
  const targetSymbol = targetIsFiat
    ? FIATS[target].code
    : (targetCoin?.symbol.toUpperCase() ?? "USD");

  const presets = sourceIsFiat
    ? FIATS[source].presets
    : ["0.01", "0.1", "1"];

  const swap = () => {
    onSourceChange(target);
    onTargetChange(source);
  };

  const result = data?.result ?? 0;
  const resultText = data
    ? `${formatAmount(data.result)} ${data.targetCode.toUpperCase()}`
    : "";

  return (
    <div className="converter" data-sc-in="">
      <div className="converter__grid">
        <div className="converter__leg">
          <div className="converter__leg-head">
            <span className="field-label">From</span>
            <span className="field-hint">You pay</span>
          </div>

          <CoinSelect
            coins={coins}
            value={source}
            onChange={onSourceChange}
            includeFiats
            exclude={target}
            label="Source currency"
          />

          <div className="amount-field">
            <input
              className="amount-field__input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-label={`Amount in ${sourceSymbol}`}
            />
            <span className="amount-field__suffix">
              {sourceSymbol}
            </span>
          </div>

          <div className="presets" role="group" aria-label="Preset amounts">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                className="preset"
                onClick={() => setAmount(preset)}
                aria-pressed={amount === preset}
              >
                {preset} {sourceSymbol}
              </button>
            ))}
          </div>
        </div>

        <div className="converter__swap">
          <button
            type="button"
            className="swap-button"
            onClick={swap}
            aria-label="Swap currencies"
            title="Swap"
          >
            <ArrowDownUp size={18} />
          </button>
        </div>

        <div className="converter__leg converter__leg--result">
          <div className="converter__leg-head">
            <span className="field-label">To</span>
            <span className="field-hint">You get</span>
          </div>

          <CoinSelect
            coins={coins}
            value={target}
            onChange={onTargetChange}
            includeFiats
            exclude={source}
            label="Target currency"
          />

          <div className="result-field">
            {error ? (
              <p className="result-field__error" role="alert">
                {error}
              </p>
            ) : data ? (
              <span
                className={`result-field__value ${
                  loading ? "is-refreshing" : ""
                }`.trim()}
                aria-hidden="true"
              >
                <CountUp
                  to={result}
                  duration={0.8}
                  decimals={decimalsFor(result)}
                  separator=" "
                  decimalSeparator=","
                  trigger="load"
                  easing="easeOut"
                />
                <span className="result-field__code">
                  {data.targetCode.toUpperCase()}
                </span>
              </span>
            ) : (
              <span className="result-field__skeleton" aria-hidden="true" />
            )}
            <span className="sr-only" aria-live="polite">
              {resultText}
            </span>
          </div>

          <p className="result-field__note">
            {data
              ? `1 ${data.sourceCode.toUpperCase()} = ${formatAmount(
                  data.rate,
                )} ${data.targetCode.toUpperCase()}`
              : "Estimated exchange rate"}
          </p>
        </div>
      </div>

      <div className="converter__foot">
        <dl className="rate-pairs">
          <div>
            <dt>1 {sourceSymbol}</dt>
            <dd>
              {data
                ? `${formatAmount(data.rate)} ${data.targetCode.toUpperCase()}`
                : "–"}
            </dd>
          </div>
          <div>
            <dt>1 {targetSymbol}</dt>
            <dd>
              {data && data.rate > 0
                ? `${formatAmount(1 / data.rate)} ${data.sourceCode.toUpperCase()}`
                : "–"}
            </dd>
          </div>
        </dl>

        <p className="converter__meta">
          <span className={`dot ${data?.stale ? "dot--stale" : ""}`} />
          {data
            ? `Updated ${formatClock(data.updatedAt)}`
            : loading
              ? "Loading rate"
              : "Rate unavailable"}
        </p>
      </div>

      <p className="converter__disclaimer">
        CoinGecko rates are estimates. Check your exchange's rate
        before making a trade.
      </p>
    </div>
  );
}
