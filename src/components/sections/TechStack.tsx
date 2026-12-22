import { useTranslations } from "next-intl";
import { skillCategories } from "@/data/skills";

const symbols: Record<string, string> = {
  backend: "M3 5h18v14H3zM6 9l3 3-3 3m6 0h5",
  frontend: "m7.5 7-5 5 5 5M16.5 7l5 5-5 5M14 4l-4 16",
  databases:
    "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  infrastructure: "M3 4h18v6H3zM3 14h18v6H3zM6 7h2m-2 10h2",
  ai: "M10 4c.8 5.6 2.4 7.2 8 8-5.6.8-7.2 2.4-8 8-.8-5.6-2.4-7.2-8-8 5.6-.8 7.2-2.4 8-8ZM19 2v6m-3-3h6m-3 11v5m-2.5-2.5h5",
  networking: "M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4m-7 4v-4h14v4",
};

export default function TechStack() {
  const t = useTranslations("techStack");
  return (
    <section id="tech-stack" className="tools chapter layout-width">
      <h2>{t("title")}</h2>
      <div className="tools-grid">
        {skillCategories.map(({ key, skills }) => (
          <div key={key} className="tool-family">
            <h3>
              <svg
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={symbols[key]} />
              </svg>
              {t("categories." + key)}
            </h3>
            <ul>
              {skills.map((skill) => (
                <li key={skill.name}>{skill.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
