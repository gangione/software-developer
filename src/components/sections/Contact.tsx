"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const email = "angionegabriel87@gmail.com";

export default function Contact() {
  const t = useTranslations("contact");
  const [feedback, setFeedback] = useState<"copied" | "copyError" | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const reset = window.setTimeout(() => setFeedback(null), 2800);
    return () => window.clearTimeout(reset);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("copied");
    } catch {
      setFeedback("copyError");
    }
  }

  return (
    <section id="contact" className="contact layout-width">
      <h2>{t("title")}</h2>
      <p className="contact-title">{t("subtitle")}</p>
      <p className="contact-note">{t("description")}</p>
      <div className="contact-actions">
        <a href={"mailto:" + email} className="primary-action">
          {email}
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.6"
            aria-hidden
          >
            <path d="M4 16 16 4M4 4h12v12" />
          </svg>
        </a>
        <button
          type="button"
          onClick={copy}
          className="secondary-action"
          aria-label={t("copy")}
          title={t("copy")}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.65"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden
          >
            {feedback === "copied" ? (
              <path d="m4 12 5 5L20 6" />
            ) : (
              <>
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
              </>
            )}
          </svg>
        </button>
      </div>
      <p className="contact-feedback" role="status">
        {feedback && t(feedback)}
      </p>
    </section>
  );
}
