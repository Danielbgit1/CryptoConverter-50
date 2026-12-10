import { scrollToSection } from "../hooks/useSmoothScroll";
import { ArrowUpRight } from "./Icons";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__top">
          <p className="site-footer__line">
            Live crypto prices and currency conversion.
          </p>

          <div className="site-footer__links">
            <a
              href="https://www.coingecko.com/en/api"
              target="_blank"
              rel="noreferrer"
            >
              CoinGecko
              <ArrowUpRight size={13} />
            </a>
            <a href="/docs" target="_blank" rel="noreferrer">
              API documentation
              <ArrowUpRight size={13} />
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className="site-footer__to-top"
            >
              Back to top
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>

        <p className="site-footer__word" aria-hidden="true">
          Crypto Converter<span>.</span>
        </p>

        <div className="site-footer__bottom">
          <span>© {year} Crypto Converter</span>
          <span>Data from CoinGecko</span>
          <span>USD · EUR · SEK</span>
        </div>
      </div>
    </footer>
  );
}
