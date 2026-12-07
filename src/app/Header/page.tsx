import { useContext, useEffect, useRef, useState } from "react";
import { subscribePageScroll } from "../hooks/pageScroll";
import { DarkModeContext } from "../store/DarkModeContext";
import { LanguageContext } from "../store/LanguageContext";
import BrandLogo from "./BrandLogo";

const LINKS = [
  ["bio", "bio"],
  ["stack", "stack"],
  ["agents", "agents"],
  ["rankings", "rankings"],
  ["contact", "contact"],
] as const;

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20 14.6A8.2 8.2 0 0 1 9.4 4 7.1 7.1 0 1 0 20 14.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 3.4v1.8M12 18.8v1.8M3.4 12h1.8M18.8 12h1.8M6.1 6.1l1.3 1.3M16.6 16.6l1.3 1.3M17.9 6.1l-1.3 1.3M7.4 16.6l-1.3 1.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Header() {
  const { t, toggleLanguage } = useContext(LanguageContext);
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("");
  const scrolledRef = useRef(false);
  const currentRef = useRef("");

  useEffect(() => {
    return subscribePageScroll((snap) => {
      const nextScrolled = snap.heroBottom <= 100;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }
      // The line is where anchor links park a section: under the fixed
      // header, and never above the scroll-padding (115px on a phone, where
      // the header itself is shorter than that padding).
      const line = Math.max(snap.headerHeight, snap.scrollPadding);
      const ids = ["bio", "stack", "agents", "rankings", "contact"] as const;
      let active = "";
      for (const id of ids) {
        const top = snap.sectionTops[id];
        const bottom = snap.sectionBottoms[id];
        if (top <= line + 1 && bottom > line) active = id;
      }
      const atEnd = snap.y + snap.viewport >= snap.scrollHeight - 2;
      if (atEnd) active = ids[ids.length - 1];
      if (active !== currentRef.current) {
        currentRef.current = active;
        setCurrent(active);
      }
    });
  }, []);

  return (
    <header className={scrolled ? "site-header is-scrolled" : "site-header"}>
      <BrandLogo label={t("name")} />
      <nav aria-label={t("navAria")}>
        <ul className="nav-list">
          {LINKS.map(([id, key]) => (
            <li key={id}>
              <a href={`#${id}`} className={current === id ? "is-current" : undefined} aria-current={current === id ? "true" : undefined}>
                {t(key)}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleDarkMode}
              aria-pressed={darkMode}
              aria-label={darkMode ? t("themeToLight") : t("themeToDark")}
            >
              {darkMode ? <SunIcon /> : <MoonIcon />}
            </button>
          </li>
          <li>
            <button
              type="button"
              className="lang-toggle"
              onClick={toggleLanguage}
              aria-label={t("langAria")}
            >
              {t("langLabel")}
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
