import type { Metadata } from "next";
import "./globals.css";
import "./nocturne.css";
import "./landing.css";
import "./studio-experience.css";
import "./experience-flow.css";
import "./landing-polish.css";
import "./landing-atmosphere.css";

export const metadata: Metadata = {
  title: "Emora — Emotional Intelligence Studio",
  description: "A context-aware space for conversation and reflection.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><body>{children}</body></html>;
}
