import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | Gabriel Angione",
    default: "Gabriel Angione — Forward Deployment Engineer",
  },
  description:
    "Co-founder and Forward Deployment Engineer at Polymorph Group. Tech Lead at Tec Solutions and founder of Track Signe. Selected projects in banking and travel.",
  keywords: [
    "Forward Deployment Engineer",
    "Software Architect",
    "DDD",
    "Domain Driven Design",
    "AI Agents",
    "MCP",
    "Model Context Protocol",
    "CQRS",
    ".NET",
    "C#",
    "Angular",
    "React",
    "Clean Architecture",
    "Gabriel Angione",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
