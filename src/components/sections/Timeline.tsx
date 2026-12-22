"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { educationIndex, useTimeline } from "@/data/timeline";

export default function Timeline() {
  const t = useTranslations("timeline");
  const items = useTimeline();
  const last = items.length - 1;
  const [active, setActive] = useState(0);
  const selectedIndex = useEffectEvent(() => active);
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stops = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const root = section.current!;
    const panel = pin.current!;
    const anchors = stops.current!;
    const line = track.current!;
    let inset = 0;
    let travel = 0;
    let width = window.innerWidth;
    let reading = false;
    let lastProgress = -1;

    // Native page scroll is the source of truth for every way into the timeline.
    function sync() {
      if (width !== window.innerWidth) return;
      const distance = inset - root.getBoundingClientRect().top;
      reading = distance >= -1 && distance <= (travel || panel.offsetHeight / 2) + 1;
      if (!travel) return;
      const progress = Math.max(0, Math.min(1, distance / travel));
      if (progress === lastProgress) return;
      lastProgress = progress;
      line.style.setProperty("--progress", String(progress));
      setActive(Math.round(progress * last));
    }

    function measure() {
      inset = parseFloat(getComputedStyle(root).scrollMarginTop);
      // Keep the entire text readable in landscape or at high browser zoom.
      const compact = panel.offsetHeight + inset > window.innerHeight + 1;
      const resized = width !== window.innerWidth || compact !== root.hasAttribute("data-compact");
      width = window.innerWidth;
      root.toggleAttribute("data-compact", compact);
      travel = anchors.offsetHeight;
      lastProgress = -1;
      // A rotation changes the length of the scroll area, sometimes to zero.
      if (resized && reading) {
        anchors.children[selectedIndex()].scrollIntoView({ block: "start", behavior: "instant" });
      }
      sync();
    }

    function handleHash() {
      const hash = window.location.hash;
      if (hash !== "#timeline" && hash !== "#experience" && hash !== "#education") return;
      const index = hash === "#education" ? educationIndex : 0;
      if (!travel) setActive(index);
    }

    measure();
    handleHash();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("hashchange", handleHash);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("hashchange", handleHash);
    };
  }, [last]);

  function goTo(index: number) {
    if (index < 0 || index > last) return;
    if (!section.current?.hasAttribute("data-compact")) {
      stops.current?.children[index].scrollIntoView({ block: "start", behavior: "instant" });
    }
    setActive(index);
  }

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let target: number;
    switch (event.key) {
      case "ArrowLeft": target = active - 1; break;
      case "ArrowRight": target = active + 1; break;
      case "Home": target = 0; break;
      case "End": target = last; break;
      default: return;
    }
    event.preventDefault();
    goTo(target);
    track.current?.children[target]?.querySelector("button")?.focus({ preventScroll: true });
  }

  return (
    <section
      id="timeline"
      className="timeline layout-width"
      aria-labelledby="timeline-title"
      tabIndex={-1}
      ref={section}
      onKeyDown={navigate}
      onFocus={(event) => {
        if (event.target === event.currentTarget && event.currentTarget.hasAttribute("data-compact")) {
          setActive(0);
        }
      }}
      style={{ "--last": last, "--active": active } as CSSProperties}
    >
      <div className="timeline-stops" ref={stops}>
        {items.map((item, i) => (
          <span
            key={item.key}
            id={i === 0 ? "experience" : i === educationIndex ? "education" : undefined}
            tabIndex={-1}
            onFocus={() => {
              if (section.current?.hasAttribute("data-compact")) setActive(i);
            }}
          />
        ))}
      </div>
      <div className="timeline-pin" ref={pin}>
        <div className="timeline-heading">
          <h2 id="timeline-title">{t("title")}</h2>
          <span className="timeline-counter" aria-hidden>
            {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <div className="work-arrows">
            {[-1, 1].map((step) => (
              <button
                type="button"
                key={step}
                aria-label={t(step < 0 ? "previous" : "next")}
                disabled={step < 0 ? active === 0 : active === last}
                onClick={() => goTo(active + step)}
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                  strokeLinejoin="round" aria-hidden>
                  <path d={step < 0 ? "M17 10H3m6-6-6 6 6 6" : "M3 10h14m-6-6 6 6-6 6"} />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <div
          className="timeline-rail"
          onTouchStart={({ touches }) => {
            touch.current = touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={({ changedTouches }) => {
            if (!touch.current) return;
            const dx = touch.current.x - changedTouches[0].clientX;
            const dy = touch.current.y - changedTouches[0].clientY;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy))) goTo(active + Math.sign(dx));
            touch.current = null;
          }}
        >
          <ol ref={track}>
            {items.map((item, i) => (
              <li key={item.key} data-kind={item.type}>
                <button
                  type="button"
                  aria-label={t("goTo", { title: item.title, organization: item.organization })}
                  aria-controls="timeline-detail"
                  aria-current={active === i ? "step" : undefined}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => goTo(i)}
                >
                  <span>{item.endYear ?? t("current")}</span>
                  <span className="timeline-marker" aria-hidden />
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div id="timeline-detail" className="timeline-detail" aria-live="polite" aria-atomic="true">
          {items.map((item, i) => (
            <article key={item.key} data-kind={item.type} inert={active !== i} aria-hidden={active !== i}>
              <div className="timeline-meta">
                <span>{item.category}</span>
                <span>{item.period}</span>
                {item.status && <span>{item.status}</span>}
              </div>
              <h3>{item.title}</h3>
              {item.href && !item.cta ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.organization} <span aria-hidden>↗</span>
                </a>
              ) : <strong>{item.organization}</strong>}
              <p>{item.description}</p>
              {item.tags.length > 0 && (
                <ul>{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              )}
              {item.href && item.cta && (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.cta} <span aria-hidden>↗</span>
                </a>
              )}
            </article>
          ))}
        </div>
        <div className="timeline-guide" aria-hidden>
          <span>↓ {t(active === last ? "end" : "scroll")}</span>
          <span>↔ {t("hint")}</span>
        </div>
      </div>
    </section>
  );
}
