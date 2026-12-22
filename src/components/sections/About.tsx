"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

const stats = ["years", "projects", "roles"] as const;
const portraitIntervalMs = 5000;

export default function About() {
  const t = useTranslations("about");
  const portrait = useRef<HTMLButtonElement>(null);
  const inView = useInView(portrait, { amount: 0.5 });
  const [illustrated, setIllustrated] = useState(false);
  const changePortrait = t(illustrated ? "showPhoto" : "showAvatar");

  useEffect(() => {
    if (!inView) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    // A manual flip also gives the new face a full interval on screen.
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden || reducedMotion.matches) return;
      timer = window.setTimeout(
        () => setIllustrated(!illustrated),
        portraitIntervalMs
      );
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      reducedMotion.removeEventListener("change", schedule);
    };
  }, [inView, illustrated]);

  return (
    <section id="about" className="bio chapter layout-width">
      <h2>{t("title")}</h2>
      <div className="bio-layout">
        <div className="bio-photo">
          <button
            ref={portrait}
            type="button"
            className="portrait"
            onClick={() => setIllustrated((current) => !current)}
            aria-label={changePortrait}
          >
            <span className="portrait-frames" data-flipped={illustrated}>
              <span>
                <Image
                  src="/images/profile.png"
                  alt="Gabriel Angione"
                  width={296}
                  height={369}
                />
              </span>
              <span>
                <Image
                  src="/images/avatar.png"
                  alt=""
                  width={320}
                  height={320}
                />
              </span>
            </span>
          </button>
          <a
            href="/Gabriel_Angione_CV_2026.pdf"
            download
            className="bio-cv secondary-action"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            {t("downloadCv")}
          </a>
        </div>
        <div className="bio-copy">
          <p className="bio-lead">{t("lead")}</p>
          {(["p1", "p2", "p3"] as const).map((key) => (
            <p key={key}>{t(key)}</p>
          ))}
          <dl>
            {stats.map((stat) => (
              <div key={stat}>
                <dt>{t("highlight." + stat + "Label")}</dt>
                <dd>{t("highlight." + stat)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
