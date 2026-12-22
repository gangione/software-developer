"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  title: string;
  subtitle: string;
}

export default function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="mb-8"
    >
      <h2 className="text-[clamp(24px,2.35vw,40px)] font-medium tracking-[-.05em] text-foreground">
        {title}
      </h2>
      <p className="mt-2 text-muted">{subtitle}</p>
    </motion.div>
  );
}
