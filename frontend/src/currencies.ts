import type { FiatCode } from "./types";

export type FiatInfo = {
  code: string;
  name: string;
  glyph: string;
  presets: string[];
};

export const FIATS: Record<FiatCode, FiatInfo> = {
  usd: {
    code: "USD",
    name: "US dollar",
    glyph: "$",
    presets: ["100", "500", "1000"],
  },
  eur: {
    code: "EUR",
    name: "Euro",
    glyph: "€",
    presets: ["100", "500", "1000"],
  },
  sek: {
    code: "SEK",
    name: "Swedish krona",
    glyph: "kr",
    presets: ["1000", "5000", "10000"],
  },
};

export function isFiat(value: string): value is FiatCode {
  return value === "usd" || value === "eur" || value === "sek";
}
