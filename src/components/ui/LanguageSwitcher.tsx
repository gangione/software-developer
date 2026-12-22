"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const next = locale === "en" ? "es" : "en";
    const suffix =
      typeof window === "undefined"
        ? ""
        : `${window.location.search}${window.location.hash}`;

    router.replace(`${pathname}${suffix}`, { locale: next });
  };

  return (
    <button
      onClick={toggleLocale}
      className="menu-action language-switch"
      aria-label={locale === "en" ? "Cambiar a español" : "Switch to English"}
    >
      <svg
        width="16"
        height="16"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.3" ry="10" />
        <path d="M2 12h20" />
      </svg>
      {locale.toUpperCase()}
    </button>
  );
}
