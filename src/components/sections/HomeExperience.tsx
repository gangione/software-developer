"use client";

import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Thinking from "@/components/sections/Thinking";
import Timeline from "@/components/sections/Timeline";
import Projects from "@/components/sections/Projects";
import TechStack from "@/components/sections/TechStack";
import Contact from "@/components/sections/Contact";
import ShellHome from "@/components/sections/ShellHome";
import { usePortfolioMode } from "@/components/ui/PortfolioModeProvider";

export default function HomeExperience() {
  const { mode } = usePortfolioMode();

  if (mode === "shell") {
    return <ShellHome />;
  }

  return (
    <div className="landing">
      <Hero />
      <Projects />
      <Timeline />
      <About />
      <Thinking />
      <TechStack />
      <Contact />
    </div>
  );
}
