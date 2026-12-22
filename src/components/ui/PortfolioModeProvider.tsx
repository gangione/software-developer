"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export type PortfolioMode = "visual" | "shell";

type Controls = {
  mode: PortfolioMode;
  setMode: (mode: PortfolioMode) => void;
};

const PortfolioModeContext = createContext<Controls | null>(null);
const changeEvent = "portfolio-mode";
const storageKey = "gangione-portfolio-mode";

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("popstate", listener);
  window.addEventListener("hashchange", listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("hashchange", listener);
  };
}

function readMode(): PortfolioMode {
  const url = new URL(window.location.href);
  const param = url.searchParams.get("mode");
  if (param === "shell" || param === "visual") return param;
  const hash = url.hash.replace(/^#(mode=)?/, "");
  if (hash === "shell" || hash === "visual") return hash;
  try {
    if (window.localStorage.getItem(storageKey) === "shell") return "shell";
  } catch {
    // The URL still works if browser storage is unavailable.
  }
  return "visual";
}

function setMode(mode: PortfolioMode) {
  const url = new URL(window.location.href);
  url.searchParams.set("mode", mode);
  // Both mode buttons return to the start of the selected view.
  url.hash = "";
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(changeEvent));
}

export function PortfolioModeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore<PortfolioMode>(
    subscribe,
    readMode,
    () => "visual"
  );

  useEffect(() => {
    // Retire the old preview parameter while preserving mode and section links.
    const url = new URL(window.location.href);
    if (url.searchParams.has("design")) {
      url.searchParams.delete("design");
      window.history.replaceState(null, "", url);
    }
    try {
      if (mode === readMode()) window.localStorage.setItem(storageKey, mode);
    } catch {
      // Saving the preference is optional.
    }
  }, [mode]);

  return (
    <PortfolioModeContext.Provider value={{ mode, setMode }}>
      {children}
    </PortfolioModeContext.Provider>
  );
}

export function usePortfolioMode() {
  const context = useContext(PortfolioModeContext);
  if (!context) throw new Error("PortfolioModeProvider is required");
  return context;
}
