import { useState } from "react";
import { FIATS } from "../currencies";
import type { Coin, FiatCode } from "../types";

type CoinIconProps = {
  coin?: Pick<Coin, "symbol" | "image">;
  fiat?: FiatCode | null;
  size?: number;
};

export function CoinIcon({ coin, fiat, size = 30 }: CoinIconProps) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };

  if (fiat) {
    return (
      <span
        className={`coin-icon coin-icon--fiat coin-icon--${fiat}`}
        style={style}
        aria-hidden="true"
      >
        {FIATS[fiat].glyph}
      </span>
    );
  }

  return (
    <span className="coin-icon" style={style}>
      <span className="coin-icon__fallback" aria-hidden="true">
        {coin?.symbol?.slice(0, 1).toUpperCase() ?? "?"}
      </span>
      {coin?.image && !failed && (
        <img
          src={coin.image}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
