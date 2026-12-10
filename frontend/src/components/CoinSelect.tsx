import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { FIATS, isFiat } from "../currencies";
import { formatUsd } from "../format";
import type { Coin, FiatCode } from "../types";
import { ChevronDown, Search } from "./Icons";
import { CoinIcon } from "./CoinIcon";

type Option = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  price: number | null;
};

type CoinSelectProps = {
  coins: Coin[];
  value: string;
  onChange: (id: string) => void;
  includeFiats?: boolean;
  exclude?: string;
  label: string;
  disabled?: boolean;
};

type Position = { top: number; left: number; width: number };

const FIAT_OPTIONS: Option[] = (
  Object.keys(FIATS) as FiatCode[]
).map((code) => ({
  id: code,
  name: FIATS[code].name,
  symbol: code,
  image: "",
  price: code === "usd" ? 1 : null,
}));

export function CoinSelect({
  coins,
  value,
  onChange,
  includeFiats = false,
  exclude,
  label,
  disabled = false,
}: CoinSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<Position>({
    top: 0,
    left: 0,
    width: 0,
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId().replace(/[^\w-]/g, "");

  const options = useMemo(() => {
    const all: Option[] = [
      ...(includeFiats ? FIAT_OPTIONS : []),
      ...coins.map((coin) => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        image: coin.image,
        price: coin.price,
      })),
    ];

    return all.filter((option) => option.id !== exclude);
  }, [coins, includeFiats, exclude]);

  const selected =
    options.find((option) => option.id === value) ??
    FIAT_OPTIONS.find((option) => option.id === value);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;

    return options.filter((option) =>
      `${option.name} ${option.symbol} ${option.id}`
        .toLowerCase()
        .includes(needle),
    );
  }, [options, query]);

  const measure = () => {
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 300), window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.left),
      Math.max(12, window.innerWidth - width - 12),
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedHeight = 382;
    const top =
      spaceBelow < estimatedHeight && rect.top > estimatedHeight
        ? Math.max(12, rect.top - estimatedHeight - 8)
        : rect.bottom + 8;

    setPosition({ top, left, width });
  };

  useLayoutEffect(() => {
    if (!open) return;
    measure();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onScroll = () => measure();
    const onResize = () => measure();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      const selectedIndex = filtered.findIndex((option) => option.id === value);
      setActive(selectedIndex >= 0 ? selectedIndex : 0);
    });

    return () => window.cancelAnimationFrame(frame);
    // Only run when the menu opens. Query changes reset the active row below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openMenu = () => {
    if (disabled) return;
    measure();
    setQuery("");
    setOpen(true);
  };

  const choose = (option: Option) => {
    onChange(option.id);
    setOpen(false);
    window.requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const onSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, filtered.length - 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActive(Math.max(filtered.length - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[active];
      if (option) choose(option);
    }
  };

  const activeOption = filtered[active];
  const activeId = activeOption ? `${baseId}-option-${activeOption.id}` : undefined;

  return (
    <div className="coin-select" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="coin-select__trigger"
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            openMenu();
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${selected?.name ?? "choose a currency"}`}
        disabled={disabled}
      >
        <span className="coin-select__value">
          {selected ? (
            <>
              <CoinIcon
                coin={selected}
                fiat={isFiat(selected.id) ? selected.id : null}
                size={30}
              />
              <span className="coin-select__text">
                <span className="coin-select__name">{selected.name}</span>
                <span className="coin-select__symbol">
                  {selected.symbol.toUpperCase()}
                </span>
              </span>
            </>
          ) : (
            <span className="coin-select__placeholder">Choose a currency</span>
          )}
        </span>
        <ChevronDown
          className={`coin-select__chevron ${open ? "is-open" : ""}`.trim()}
        />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={popoverRef}
              className="coin-menu"
              style={{
                top: position.top,
                left: position.left,
                width: position.width,
              }}
              initial={{ opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.99 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="coin-menu__search">
                <Search size={16} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={onSearchKeyDown}
                  placeholder="Search by name or symbol"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${baseId}-list`}
                  aria-autocomplete="list"
                  aria-activedescendant={activeId}
                />
              </div>

              <div
                className="coin-menu__list"
                data-lenis-prevent-wheel=""
                ref={listRef}
                id={`${baseId}-list`}
                role="listbox"
                aria-label={label}
              >
                {filtered.length === 0 ? (
                  <p className="coin-menu__empty">No currencies match your search.</p>
                ) : (
                  filtered.map((option, index) => (
                    <button
                      key={option.id}
                      id={`${baseId}-option-${option.id}`}
                      type="button"
                      role="option"
                      aria-selected={option.id === value}
                      data-index={index}
                      data-active={index === active ? "" : undefined}
                      className="coin-option"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => choose(option)}
                    >
                      <CoinIcon
                        coin={option}
                        fiat={isFiat(option.id) ? option.id : null}
                        size={28}
                      />
                      <span className="coin-option__name">{option.name}</span>
                      <span className="coin-option__symbol">
                        {option.symbol.toUpperCase()}
                      </span>
                      <span className="coin-option__price">
                        {option.price === null ? "" : formatUsd(option.price)}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <p className="coin-menu__foot">
                {filtered.length} currencies
              </p>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
