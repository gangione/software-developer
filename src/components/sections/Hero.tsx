"use client";

import { useTranslations } from "next-intl";
import { polymorphUrl } from "@/data/experience";
import SpaceScene from "@/components/3d/SpaceScene";

export function Identity() {
  const t = useTranslations("hero");
  const work = useTranslations("experience.roles.polymorph");

  return (
    <div className="identity">
      <h1>{t("name")}</h1>
      <p className="hero-role">
        {t("role")}
        <span className="employer">
          <span aria-hidden className="role-divider">
            {" "}
            ·{" "}
          </span>
          {t("founder")}{" "}
          <a href={polymorphUrl} target="_blank" rel="noopener noreferrer">
            {work("company")}
            <svg
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              <path d="M4 16 16 4M5 4h11v11" />
            </svg>
          </a>
        </span>
      </p>
    </div>
  );
}

export default function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="portfolio-hero">
      <SpaceScene />
      <div className="hero-content layout-width">
        <Identity />
        <div className="hero-actions">
          <a href="#projects" className="primary-action">
            {t("cta.projects")}
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              stroke="currentColor"
              strokeWidth="1.65"
              fill="none"
              aria-hidden
            >
              <path d="M9 2v13m-6-6 6 6 6-6" />
            </svg>
          </a>
          <a href="#contact" className="secondary-action">
            <svg
              width="17"
              height="17"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.45"
              aria-hidden
            >
              <rect x="1.5" y="3.7" width="17" height="12.6" rx="3" />
              <path d="m2 5 8 5.6L18 5" />
            </svg>
            {t("cta.contact")}
          </a>
        </div>
      </div>
    </section>
  );
}
