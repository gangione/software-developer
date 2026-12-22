"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { usePortfolioMode } from "./PortfolioModeProvider";

export default function ModeToggle() {
  const t = useTranslations("shell.toggle");
  const { mode, setMode } = usePortfolioMode();
  const router = useRouter();
  const path = usePathname();

  return (
    <div className="mode-switch" role="group" aria-label={t("label")}>
      {(["visual", "shell"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={mode === item}
          onClick={() => {
            setMode(item);
            if (path !== "/") router.push("/?mode=" + item);
            else window.scrollTo({ top: 0, behavior: "instant" });
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden
          >
            {item === "visual" ? (
              <path
                d="M2.5 2.5h5.9v5.9H2.5zM11.6 2.5h5.9v5.9h-5.9zM2.5 11.6h5.9v5.9H2.5zM11.6 11.6h5.9v5.9h-5.9z"
                strokeLinejoin="round"
              />
            ) : (
              <path d="m3 5 5 5-5 5m7 0h7" />
            )}
          </svg>
          {t(item)}
        </button>
      ))}
    </div>
  );
}
