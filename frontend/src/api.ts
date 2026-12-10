import type {
  ConvertResponse,
  HistoryResponse,
  MarketResponse,
} from "./types";

const BASE = import.meta.env.VITE_API_BASE ?? "";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${BASE}${path}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Could not reach the server. Check that the API is running on port 8000.",
      0,
    );
  }

  if (!response.ok) {
    let message = `The server returned status ${response.status}`;

    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) message = body.detail;
    } catch {
      // The body was not JSON. Keep the status message.
    }

    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export function fetchMarkets(force = false, signal?: AbortSignal) {
  return request<MarketResponse>(`/api/markets${force ? "?force=true" : ""}`, signal);
}

export function fetchConversion(
  source: string,
  target: string,
  amount: number,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    source,
    target,
    amount: String(amount),
  });

  return request<ConvertResponse>(`/api/convert?${params}`, signal);
}

export function fetchHistory(coin: string, days: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ days: String(days) });
  return request<HistoryResponse>(`/api/history/${encodeURIComponent(coin)}?${params}`, signal);
}
