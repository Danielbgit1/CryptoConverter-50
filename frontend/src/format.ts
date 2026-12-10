const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatPrice(value: number): string {
  if (!Number.isFinite(value)) return "–";

  const abs = Math.abs(value);
  let digits = 2;

  if (abs > 0 && abs < 1) digits = 4;
  if (abs > 0 && abs < 0.01) digits = 6;
  if (abs > 0 && abs < 0.0001) digits = 8;

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: abs > 0 && abs < 1 ? 2 : 0,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatUsd(value: number): string {
  return `$${formatPrice(value)}`;
}

export function formatCompactUsd(value: number): string {
  return `$${compact.format(value)}`;
}

export function formatPercent(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "–";

  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  const number = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));

  return `${sign}${number} %`;
}

export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return "–";

  const abs = Math.abs(value);
  let digits = 2;

  if (abs > 0 && abs < 1) digits = 6;
  if (abs > 0 && abs < 0.01) digits = 8;
  if (abs > 0 && abs < 0.0001) digits = 10;

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatClock(iso: string | null): string {
  if (!iso) return "–";

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(iso));
}

export function formatDay(iso: string | number): string {
  const date = typeof iso === "number" ? new Date(iso) : new Date(iso);

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatChartDay(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
  }).format(new Date(timestamp));
}

export function parseAmount(input: string): number | null {
  const normalised = input.replace(/\s|\u00a0/g, "").replace(",", ".");
  if (!normalised) return null;

  const value = Number(normalised);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
