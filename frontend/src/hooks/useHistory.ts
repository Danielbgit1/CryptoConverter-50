import { useCallback, useEffect, useRef, useState } from "react";
import { fetchHistory } from "../api";
import type { HistoryResponse } from "../types";

type HistoryState = {
  data: HistoryResponse | null;
  loading: boolean;
  error: string | null;
};

export function useHistory(coin: string, days: number) {
  const [state, setState] = useState<HistoryState>({
    data: null,
    loading: true,
    error: null,
  });
  const [nonce, setNonce] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    controller.current?.abort();
    controller.current = new AbortController();

    setState((current) => ({
      data:
        current.data?.coinId === coin && current.data.days === days
          ? current.data
          : null,
      loading: true,
      error: null,
    }));

    fetchHistory(coin, days, controller.current.signal)
      .then((data) => {
        setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;

        setState({
          data: null,
          loading: false,
          error:
            error instanceof Error ? error.message : "Could not fetch price history",
        });
      });

    return () => controller.current?.abort();
  }, [coin, days, nonce]);

  const retry = useCallback(() => setNonce((value) => value + 1), []);

  return { ...state, retry };
}
