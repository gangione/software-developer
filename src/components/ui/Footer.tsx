import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("contact");

  return (
    <footer className="portfolio-footer">
      <div className="layout-width">
        <span>© {new Date().getFullYear()} Gabriel Angione</span>
        <span>{t("location")}</span>
        <nav aria-label={t("socialLinks")}>
          <a
            href="https://github.com/gangione"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <span aria-hidden>↗</span>
          </a>
          <a
            href="https://www.linkedin.com/in/gabriel-angione/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <span aria-hidden>↗</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
