import { useTranslations } from "next-intl";

export const polymorphUrl = "https://polymorphgroup.ai/";
const tecUrl = "https://tecsolutions.com.ar/";
const caucionesUrl = "https://cauciones.com/";

// Both views use the same order: current roles first, then latest completion.
const milestones = [
  { key: "polymorph", type: "work", label: "Polymorph", endYear: null, href: polymorphUrl },
  { key: "tecSolutionsLead", type: "work", label: "Tec Solutions", endYear: null, href: tecUrl },
  {
    key: "uba",
    type: "education",
    label: "UBA",
    endYear: 2026,
    href: "https://economicas.uba.ar/alumnos/sistemas/",
  },
  { key: "tecSolutionsDev", type: "work", label: "Tec Solutions", endYear: 2024, href: tecUrl },
  { key: "caucionesDev", type: "work", label: "Cauciones", endYear: 2023, href: caucionesUrl },
  {
    key: "udemy",
    type: "education",
    label: "Udemy",
    endYear: 2022,
    href: "https://www.udemy.com/certificate/UC-3fb6e2d1-82ba-4d7b-88bd-c983d7c5e3c5/",
  },
  { key: "caucionesAdmin", type: "work", label: "Cauciones", endYear: 2020, href: caucionesUrl },
  { key: "caucionesSupport", type: "work", label: "Cauciones", endYear: 2017, href: caucionesUrl },
  { key: "bachiller", type: "education", label: "Juan B. Lasalle", endYear: 2014, href: null },
] as const;

export const educationIndex = milestones.findIndex((item) => item.type === "education");

export function useTimeline() {
  const t = useTranslations();
  return milestones.map((item) => {
    const work = item.type === "work";
    const path = (work ? "experience.roles." : "education.items.") + item.key;
    return {
      ...item,
      category: t("timeline." + item.type),
      title: t(path + ".title"),
      organization: t(path + (work ? ".company" : ".institution")),
      period: t(path + ".period"),
      description: t(path + ".description"),
      tags: work ? (t.raw(path + ".tags") as string[]) : [],
      status: work ? null : t(path + ".status"),
      cta: !work && item.href ? t(path + ".cta") : null,
    };
  });
}
