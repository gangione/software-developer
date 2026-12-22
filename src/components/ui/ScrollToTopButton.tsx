"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { createRocketFlight } from "./rocketFlight";

function arrive() {
  window.scrollTo({ top: 0, behavior: "instant" });
  if (
    window.location.hash &&
    !/^#(mode=)?(shell|visual)$/.test(window.location.hash)
  ) {
    const { pathname, search } = window.location;
    window.history.replaceState(null, "", pathname + search);
  }
}

export default function ScrollToTopButton() {
  const t = useTranslations("scrollToTop");
  const [visible, setVisible] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);

  useEffect(() => {
    const sync = () =>
      setVisible(window.scrollY > Math.min(560, window.innerHeight * 0.55));
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    if (!origin || !canvas.current) return;
    const startY = window.scrollY;
    const duration = 920 + Math.min(540, startY * 0.12);
    const draw = createRocketFlight(canvas.current, origin, duration);
    const start = performance.now();
    let frame: number;

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    const stop = () => {
      cancelAnimationFrame(frame);
      setOrigin(null);
    };
    window.addEventListener("wheel", stop, options);
    window.addEventListener("pointerdown", stop, options);
    window.addEventListener("keydown", stop, options);
    window.addEventListener("popstate", stop, options);
    document.addEventListener("visibilitychange", stop, options);

    function tick(now: number) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration) {
        arrive();
        setOrigin(null);
        return;
      }

      // One clock drives liftoff and scroll. Override CSS smooth scrolling per frame.
      const u = Math.max(0, (elapsed - 65) / (duration - 65));
      const eased = u ** 3 * (10 - 15 * u + 6 * u ** 2);
      window.scrollTo({ top: startY * (1 - eased), behavior: "instant" });
      draw?.(elapsed);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, [origin]);

  return (
    <>
      {origin && <canvas ref={canvas} className="rocket-flight" aria-hidden />}
      <button
        type="button"
        className="to-top"
        aria-label={t("label")}
        disabled={!visible || !!origin}
        aria-hidden={!visible || !!origin}
        onClick={(event) => {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            arrive();
          } else {
            setOrigin(event.currentTarget.getBoundingClientRect());
          }
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12 20V4m-7 7 7-7 7 7" />
        </svg>
      </button>
    </>
  );
}
