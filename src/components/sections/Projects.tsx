"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import { Link } from "@/i18n/navigation";

const count = projects.length;

function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: "rotate(" + angle + "deg)" }}
      aria-hidden
    >
      <path d="M3 10h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export default function Projects() {
  const t = useTranslations("projects");
  const client = useTranslations("experience.roles.polymorph");
  const [active, setActive] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const advance = useCallback((step: number) => {
    setActive((current) => (current + step + count) % count);
  }, []);

  useEffect(() => {
    const element = deck.current;
    if (!element) return;

    // Consume one project per horizontal gesture, including the trackpad's inertia.
    let distance = 0;
    let lastTime = 0;
    let moved = false;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && !event.shiftKey) return;
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();

      if (event.timeStamp - lastTime > 150 || delta * distance < 0) {
        distance = 0;
        moved = false;
      }
      lastTime = event.timeStamp;
      if (moved) return;
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? element.clientWidth
            : 1;
      distance += delta * unit;
      if (Math.abs(distance) >= 38) {
        moved = true;
        advance(Math.sign(distance));
      }
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [advance]);

  return (
    <section
      className="works layout-width"
      id="projects"
      aria-labelledby="projects-title"
      aria-roledescription={t("carousel")}
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (deck.current?.contains(event.target as Node)) {
          deck.current.focus({ preventScroll: true });
        }
        advance(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <h2 id="projects-title">{t("title")}</h2>
      <div className="work-dots">
        {projects.map(({ key }, index) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(index)}
            aria-label={t("goTo", { title: t("items." + key + ".title") })}
            aria-current={active === index ? "true" : undefined}
            aria-controls="project-deck"
          />
        ))}
      </div>
      <div className="work-arrows">
        <button
          type="button"
          aria-label={t("previous")}
          aria-controls="project-deck"
          onClick={() => advance(-1)}
        >
          <Arrow angle={180} />
        </button>
        <button
          type="button"
          aria-label={t("next")}
          aria-controls="project-deck"
          onClick={() => advance(1)}
        >
          <Arrow />
        </button>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {active + 1} / {count} · {t("items." + projects[active].key + ".title")}
      </span>
      <div
        className="work-deck"
        id="project-deck"
        ref={deck}
        tabIndex={0}
        role="group"
        aria-label={t("dragHint")}
      >
        {projects.map((project, index) => {
          const depth = (index - active + count) % count;
          const front = depth === 0;
          const name = "items." + project.key;
          const title = t(name + ".title");
          const code = "github" in project;
          return (
            <div
              className="work-layer"
              key={project.key}
              data-project={project.slug}
              data-depth={depth === count - 1 ? -1 : depth}
            >
              <motion.article
                className="work-card"
                inert={!front}
                aria-hidden={!front}
                drag={front ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.46}
                dragMomentum={false}
                onDragEnd={(_, { offset, velocity }) => {
                  if (
                    Math.abs(offset.x) > 55 ||
                    (Math.abs(offset.x) > 12 && Math.abs(velocity.x) > 420)
                  ) {
                    advance(offset.x < 0 ? 1 : -1);
                  }
                }}
              >
                <div className="work-art" aria-hidden>
                  {project.featured && <span className="work-rings" />}
                  <Image
                    src={project.image}
                    alt=""
                    draggable={false}
                    className={
                      project.featured ? "work-mineral" : "work-screen"
                    }
                    width={600}
                    height={project.featured ? 600 : 375}
                    sizes="(max-width: 759px) 75vw, (max-width: 1200px) 40vw, 490px"
                  />
                </div>
                <div className="work-copy">
                  <div className="work-role">
                    {project.featured && <strong>{client("company")}</strong>}
                    <span>{t(name + ".role")}</span>
                    {"inDevelopment" in project && (
                      <span>{t("inDevelopment")}</span>
                    )}
                  </div>
                  <h3>{title}</h3>
                  <p>{t(name + ".description")}</p>
                  <ul>
                    {(t.raw(name + ".tags") as string[]).map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <div className="work-actions">
                    <Link
                      href={"/projects/" + project.slug}
                      draggable={false}
                      className="primary-action"
                    >
                      {t("viewCaseStudy")} <Arrow />
                    </Link>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      draggable={false}
                    >
                      {t(code ? "viewCode" : "viewProject")}{" "}
                      <Arrow angle={-45} />
                    </a>
                  </div>
                </div>
              </motion.article>
              {depth > 0 && depth <= 3 && (
                <button
                  className="work-spine"
                  type="button"
                  tabIndex={-1}
                  onClick={() => {
                    deck.current?.focus({ preventScroll: true });
                    setActive(index);
                  }}
                  aria-label={title}
                >
                  <span>{title}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
