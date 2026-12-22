"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ThoughtModel from "@/components/3d/ThoughtModel";

const principles = ["systems", "ddd", "ai", "buildLearn"] as const;

export default function Thinking() {
  const t = useTranslations("thinking");
  const [active, setActive] = useState<(typeof principles)[number]>("systems");
  const [open, setOpen] = useState(true);

  return (
    <section id="thinking" className="principles chapter layout-width">
      <h2>{t("title")}</h2>
      <div className="principles-layout">
        <div className="principle-list">
          {principles.map((key, index) => {
            const expanded = open && active === key;
            return (
              <div className="principle" key={key}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={"thought-" + key}
                    onClick={() => {
                      setActive(key);
                      setOpen(!expanded);
                    }}
                  >
                    <span aria-hidden>0{index + 1}</span>
                    {t("items." + key + ".title")}
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      aria-hidden
                    >
                      <path d={expanded ? "M3 10H17" : "M3 10H17M10 3v14"} />
                    </svg>
                  </button>
                </h3>
                <div id={"thought-" + key} aria-hidden={!expanded}>
                  <p>{t("items." + key + ".description")}</p>
                </div>
              </div>
            );
          })}
        </div>
        <ThoughtModel model={active} />
      </div>
    </section>
  );
}
