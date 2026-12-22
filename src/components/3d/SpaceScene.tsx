"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { usePortfolioMode } from "@/components/ui/PortfolioModeProvider";

export default function SpaceScene() {
  const { mode } = usePortfolioMode();
  const t = useTranslations("hero");
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    import("./universe")
      .then(({ mountUniverse }) => {
        if (cancelled) return;
        dispose = mountUniverse(element, mode === "shell");
      })
      .catch(() => {
        // The CSS sky and horizon poster remain visible without WebGL.
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [mode]);

  return (
    <>
      <div className="space-stage" aria-hidden>
        <canvas ref={canvas} />
      </div>
      <div className="scene-footer layout-width">
        <span className="location">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden
          >
            <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.7" />
          </svg>
          {t("location")}
        </span>
      </div>
    </>
  );
}
