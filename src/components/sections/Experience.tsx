"use client";

import { useTranslations } from "next-intl";
import { experiences } from "@/data/experience";

export default function Experience() {
  const t = useTranslations("experience");

  return (
    <section id="experience" className="jobs layout-width">
      <h2>{t("title")}</h2>
      {experiences.map(({ key, companyUrl, endYear }) => (
        <details key={key} open={endYear === null} className="job">
          <summary>
            <span>{t(`roles.${key}.period`)}</span>
            <h3>{t(`roles.${key}.title`)}</h3>
            <strong>{t(`roles.${key}.company`)}</strong>
          </summary>
          <div>
            <p>{t(`roles.${key}.description`)}</p>
            <ul>
              {(t.raw(`roles.${key}.tags`) as string[]).map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <a href={companyUrl} target="_blank" rel="noopener noreferrer">
              {t(`roles.${key}.company`)} ↗
            </a>
          </div>
        </details>
      ))}
    </section>
  );
}
