"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import CommandPalette from "./CommandPalette";
import LanguageSwitcher from "./LanguageSwitcher";
import ModeToggle from "./ModeToggle";
import { usePortfolioMode } from "./PortfolioModeProvider";

const sections = [
  ["projects", "projects", "/projects"],
  ["experience", "experience", "/experience"],
  ["about", "about", "/about-me"],
  ["contact", "contact", "/contact"],
  ["thinking", "thinking", "/help"],
  ["techStack", "tech-stack", "/stack"],
  ["education", "education", "/education"],
] as const;

export default function Navbar() {
  const t = useTranslations("nav");
  const { mode } = usePortfolioMode();
  const home = usePathname() === "/";
  const homeUrl = "/?mode=" + mode;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 20);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <header className="portfolio-nav" data-solid={scrolled || mobileOpen}>
      <nav className="nav-wrap">
        <Link
          className="portfolio-logo"
          href={homeUrl}
          onClick={() => {
            setMobileOpen(false);
            if (home) window.scrollTo({ top: 0 });
          }}
        >
          <svg
            width="33"
            height="33"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden
          >
            <path
              d="M18 0C20.8 13 23 15.2 36 18C23 20.8 20.8 23 18 36C15.2 23 13 20.8 0 18C13 15.2 15.2 13 18 0Z"
              fill="currentColor"
            />
            <path
              d="M29 2v9m-4.5-4.5h9"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
          gangione.dev
        </Link>
        <div className="nav-links" id="portfolio-links" data-open={mobileOpen}>
          {sections.map(([key, id, command]) =>
            mode === "shell" && home ? (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  window.dispatchEvent(
                    new CustomEvent("portfolio-shell-command", {
                      detail: command,
                    })
                  );
                }}
              >
                {command}
              </button>
            ) : home ? (
              <a key={key} href={"#" + id} onClick={() => setMobileOpen(false)}>
                {t(key)}
              </a>
            ) : (
              <Link
                key={key}
                href={"/?mode=visual#" + id}
                onClick={() => setMobileOpen(false)}
              >
                {t(key)}
              </Link>
            )
          )}
          <Link href="/blog" onClick={() => setMobileOpen(false)}>
            {t("blog")}
          </Link>
        </div>
        <div className="nav-tools">
          <CommandPalette />
          <LanguageSwitcher />
          <ModeToggle />
          <button
            type="button"
            className="mobile-menu-toggle menu-action"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            aria-controls="portfolio-links"
            aria-expanded={mobileOpen}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              aria-hidden
            >
              <path
                d={mobileOpen ? "M5 5l14 14M5 19 19 5" : "M2 8h20M2 16h20"}
              />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
