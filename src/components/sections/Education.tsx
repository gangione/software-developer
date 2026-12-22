import { useTranslations } from "next-intl";

const studies = ["uba", "udemy", "bachiller"] as const;

export default function Education() {
  const t = useTranslations("education");
  return (
    <section id="education" className="studies chapter layout-width">
      <h2>{t("title")}</h2>
      <ol>
        {studies.map((study) => {
          const item = "items." + study + ".";
          const href = t(item + "href");
          return (
            <li key={study}>
              <div className="study-meta">
                <span>{t(item + "period")}</span>
                <span>{t(item + "status")}</span>
              </div>
              <h3>{t(item + "title")}</h3>
              <p>{t(item + "institution")}</p>
              <p>{t(item + "description")}</p>
              {href && (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {t(item + "cta")} <span aria-hidden>↗</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
