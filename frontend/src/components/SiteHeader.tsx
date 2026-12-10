import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatClock } from "../format";
import { scrollToSection } from "../hooks/useSmoothScroll";
import { ArrowDownUp, Close, Logo, Refresh } from "./Icons";

type SiteHeaderProps = {
  updatedAt: string | null;
  stale: boolean;
  refreshing: boolean;
  onRefresh: () => void;
};

const links = [
  { id: "vaxla", label: "Converter" },
  { id: "marknad", label: "Market" },
  { id: "historik", label: "History" },
];

export function SiteHeader({
  updatedAt,
  stale,
  refreshing,
  onRefresh,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".site-header")) return;
      setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => scrollToSection(id), 40);
  };

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`.trim()}>
      <div className="shell site-header__inner">
        <a
          className="brand"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            scrollToSection("top");
          }}
        >
          <Logo className="brand__mark" />
          <span className="brand__name">Crypto Converter</span>
        </a>

        <nav className="site-nav" aria-label="Main navigation">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                go(link.id);
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="site-header__side">
          <div className="market-status" data-stale={stale ? "" : undefined}>
            <span className="market-status__dot" aria-hidden="true" />
            <span className="market-status__text">
              {updatedAt
                ? `${stale ? "Last updated" : "Live"} ${formatClock(updatedAt)}`
                : "Connecting"}
            </span>
            <button
              type="button"
              className="icon-button market-status__refresh"
              onClick={onRefresh}
              aria-label="Refresh prices"
              title="Refresh prices"
              disabled={refreshing}
            >
              <Refresh
                size={14}
                className={refreshing ? "is-spinning" : undefined}
              />
            </button>
          </div>

          <button
            type="button"
            className="button button--primary button--small site-header__cta"
            onClick={() => go("vaxla")}
          >
            Convert now
            <ArrowDownUp size={15} />
          </button>

          <button
            type="button"
            className="icon-button nav-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <Close /> : <span className="nav-toggle__bars" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            className="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <nav aria-label="Mobile navigation">
              {links.map((link, index) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    go(link.id);
                  }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index, duration: 0.24 }}
                >
                  <span>{link.label}</span>
                  <ArrowDownUp size={16} />
                </motion.a>
              ))}
            </nav>
            <p className="mobile-nav__meta">
              CoinGecko data is cached for 1 minute.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
