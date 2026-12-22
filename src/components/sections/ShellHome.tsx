"use client";

import {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import SpaceScene from "@/components/3d/SpaceScene";
import { Identity } from "@/components/sections/Hero";
import { useTimeline } from "@/data/timeline";
import { projects } from "@/data/projects";
import { usePortfolioMode } from "@/components/ui/PortfolioModeProvider";

type ShellCommandId =
  | "help"
  | "aboutMe"
  | "projects"
  | "stack"
  | "timeline"
  | "contact"
  | "cv"
  | "gui";

type ShellEntry = {
  id: string;
  command: string;
  lines: ShellOutputLine[] | "timeline";
};

type ShellOutputLine = {
  text: string;
  href?: string;
  command?: string;
  download?: string;
};

type CommandCard = {
  id: ShellCommandId;
  command: string;
  icon: "user" | "projects" | "stack" | "timeline" | "contact";
};

const prompt = "gabriel@gangione.dev:~$";
const cvHref = "/Gabriel_Angione_CV_2026.pdf";

const shellLineLinks: Partial<Record<ShellCommandId, string[]>> = {
  contact: [
    "mailto:angionegabriel87@gmail.com",
    "https://github.com/gangione",
    "https://www.linkedin.com/in/gabriel-angione/",
  ],
};

function getShellLineLinks(
  locale: string
): Partial<Record<ShellCommandId, string[]>> {
  return {
    ...shellLineLinks,
    projects: projects.map(({ slug }) => "/" + locale + "/projects/" + slug),
  };
}

const commandCards: CommandCard[] = [
  { id: "aboutMe", command: "/about-me", icon: "user" },
  { id: "projects", command: "/projects", icon: "projects" },
  { id: "stack", command: "/stack", icon: "stack" },
  { id: "timeline", command: "/timeline", icon: "timeline" },
  { id: "contact", command: "/contact", icon: "contact" },
];

const commandAliases: Record<string, ShellCommandId | "clear"> = {
  help: "help",
  "/help": "help",
  "/about": "aboutMe",
  "/about-me": "aboutMe",
  about: "aboutMe",
  "/projects": "projects",
  projects: "projects",
  "/stack": "stack",
  "/tech-stack": "stack",
  stack: "stack",
  "/timeline": "timeline",
  timeline: "timeline",
  "/experience": "timeline",
  experience: "timeline",
  "/education": "timeline",
  education: "timeline",
  "/contact": "contact",
  contact: "contact",
  "/cv": "cv",
  cv: "cv",
  "/gui": "gui",
  gui: "gui",
  clear: "clear",
  "/clear": "clear",
};

function toShellOutputLines(
  commandId: ShellCommandId,
  rawLines: string[],
  lineLinks: Partial<Record<ShellCommandId, string[]>>
): ShellOutputLine[] {
  if (commandId === "help") {
    return rawLines.map((text) => {
      const command = text.trim().match(/^\/[a-z-]+/)?.[0];
      return command ? { text, command } : { text };
    });
  }

  if (commandId === "cv") {
    return rawLines.map((text) => ({
      text,
      href: cvHref,
      download: "Gabriel_Angione_CV_2026.pdf",
    }));
  }

  const links = lineLinks[commandId];
  if (!links) {
    return rawLines.map((text) => ({ text }));
  }

  let linkedIndex = 0;
  return rawLines.map((text) => {
    if (!text.trim().startsWith(">")) {
      return { text };
    }

    const href = links[linkedIndex];
    linkedIndex += 1;
    return href ? { text, href } : { text };
  });
}

function ShellIcon({ icon }: { icon: CommandCard["icon"] }) {
  if (icon === "user") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 21a8 8 0 0 0-16 0" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }

  if (icon === "projects") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M7 8h.01M11 8h.01M15 8h2M7 12h5M7 15h9" />
      </svg>
    );
  }

  if (icon === "stack") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m8 18-6-6 6-6" />
        <path d="m16 6 6 6-6 6" />
        <path d="m14 4-4 16" />
      </svg>
    );
  }

  if (icon === "timeline") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12h20M6 12V5h4m4 14h4v-7" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function ShellTimeline() {
  const items = useTimeline();
  return (
    <ol className="shell-timeline">
      {items.map((item) => (
        <li key={item.key} data-kind={item.type}>
          <span aria-hidden>{item.type === "work" ? "●" : "◇"}</span>
          <div>
            <span className="sr-only">{item.category} </span>
            <span className="shell-period">{item.period}</span>
            {item.href ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.organization} <span aria-hidden>↗</span>
              </a>
            ) : item.organization}
            <p>{item.title}{item.status && <> · {item.status}</>}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function ShellHome() {
  const t = useTranslations("shell");
  const locale = useLocale();
  const { setMode } = usePortfolioMode();
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const lineLinks = useMemo(() => getShellLineLinks(locale), [locale]);
  const initialEntries = useMemo<ShellEntry[]>(
    () => [
      {
        id: "initial-projects",
        command: "/projects",
        lines: toShellOutputLines(
          "projects",
          t.raw("commands.projects.output") as string[],
          lineLinks
        ),
      },
    ],
    [lineLinks, t]
  );
  const [entries, setEntries] = useState<ShellEntry[]>(initialEntries);
  const [input, setInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const terminal = terminalRef.current;
    const lastEntry = terminal?.lastElementChild;
    if (!terminal || !(lastEntry instanceof HTMLElement)) return;
    // Keep the command and the first matches visible when the response wraps.
    terminal.scrollTop = lastEntry.offsetTop - terminal.clientTop - 15;
  }, [entries]);

  const getOutput = useCallback(
    (commandId: ShellCommandId): ShellEntry["lines"] => {
      if (commandId === "timeline") return "timeline";
      return toShellOutputLines(
        commandId,
        t.raw(`commands.${commandId}.output`) as string[],
        lineLinks
      );
    },
    [lineLinks, t]
  );

  const runCommand = useCallback(
    (rawCommand: string) => {
      const command = rawCommand.trim();
      if (!command) return;

      const normalized = command.toLowerCase();
      const commandId = Object.hasOwn(commandAliases, normalized)
        ? commandAliases[normalized]
        : undefined;
      setCommandHistory((current) => [...current, command]);
      setHistoryIndex(null);
      setInput("");

      if (commandId === "clear") {
        setEntries([]);
        return;
      }

      if (!commandId) {
        setEntries((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            command,
            lines: [{ text: t("errors.unknown", { command }) }],
          },
        ]);
        return;
      }

      setEntries((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          command,
          lines: getOutput(commandId),
        },
      ]);

      if (commandId === "cv") {
        const link = document.createElement("a");
        link.href = cvHref;
        link.download = "Gabriel_Angione_CV_2026.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      if (commandId === "gui") {
        window.setTimeout(() => setMode("visual"), 350);
      }
    },
    [getOutput, setMode, t]
  );

  useEffect(() => {
    function onShellCommand(event: Event) {
      const command = (event as CustomEvent<string>).detail;
      if (typeof command === "string") {
        inputRef.current?.focus({ preventScroll: true });
        runCommand(command);
      }
    }

    window.addEventListener("portfolio-shell-command", onShellCommand);
    return () => {
      window.removeEventListener("portfolio-shell-command", onShellCommand);
    };
  }, [runCommand]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(input);
  }

  function recallHistory(direction: "up" | "down") {
    if (commandHistory.length === 0) return;

    if (direction === "up") {
      const nextIndex =
        historyIndex === null
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);

      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex] ?? "");
      return;
    }

    if (historyIndex === null) return;

    const nextIndex = historyIndex + 1;
    if (nextIndex >= commandHistory.length) {
      setHistoryIndex(null);
      setInput("");
      return;
    }

    setHistoryIndex(nextIndex);
    setInput(commandHistory[nextIndex] ?? "");
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      recallHistory("up");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      recallHistory("down");
    }
  }

  function renderOutputLine(line: ShellOutputLine, index: number) {
    const className = `block w-full break-words text-left transition-colors ${
      line.text.startsWith(">") ? "text-accent-blue-light" : ""
    } ${
      line.href || line.command
        ? "cursor-pointer hover:text-accent-cyan hover:underline hover:underline-offset-4"
        : ""
    }`;

    if (line.command) {
      return (
        <button
          key={index}
          type="button"
          onClick={() => runCommand(line.command ?? "")}
          className={className}
        >
          {line.text}
        </button>
      );
    }

    if (line.href) {
      const isExternal = line.href.startsWith("http");
      return (
        <a
          key={index}
          href={line.href}
          download={line.download}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className={className}
        >
          {line.text}
        </a>
      );
    }

    return (
      <p key={index} className={className}>
        {line.text}
      </p>
    );
  }

  return (
    <section className="shell-home">
      <SpaceScene />
      <div className="shell-content layout-width">
        <Identity />
        <div className="terminal">
          <div className="terminal-header">
            <span aria-hidden>
              <i />
              <i />
              <i />
            </span>
            <p>gabriel@gangione.dev ~</p>
            <button
              type="button"
              onClick={() => runCommand("/clear")}
              title="/clear"
              aria-label="/clear"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                aria-hidden
              >
                <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
              </svg>
            </button>
          </div>
          <div
            className="terminal-output"
            ref={terminalRef}
            role="log"
            tabIndex={0}
            onClick={(e) => {
              if (e.target === e.currentTarget) inputRef.current?.focus();
            }}
          >
            {entries.map((entry) => (
              <div key={entry.id} className="shell-entry">
                <p>
                  <span>{prompt}</span> {entry.command}
                </p>
                {entry.lines === "timeline" ? <ShellTimeline /> : entry.lines.map(renderOutputLine)}
              </div>
            ))}
          </div>
          <form onSubmit={onSubmit} className="terminal-prompt">
            <label htmlFor="shell-command">
              <span className="hidden sm:inline">{prompt}</span>
              <span className="sm:hidden">~$</span>
            </label>
            <input
              id="shell-command"
              ref={inputRef}
              value={input}
              placeholder="/help"
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onInputKeyDown}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              aria-label={t("inputLabel")}
            />
            <button
              type="submit"
              aria-label={t("inputLabel")}
              disabled={!input.trim()}
            >
              ↵
            </button>
          </form>
          <div className="terminal-tools">
            {commandCards.map((card) => (
              <button
                key={card.id}
                type="button"
                title={t("cards." + card.id + ".description")}
                onClick={() => runCommand(card.command)}
              >
                <ShellIcon icon={card.icon} />
                {card.command}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="shell-hint"
          onClick={() => runCommand("/help")}
        >
          {t("hint")}
        </button>
      </div>
    </section>
  );
}
