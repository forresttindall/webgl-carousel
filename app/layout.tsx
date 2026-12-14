import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Nav from "@/components/Nav";
import "./styles/shared.css";

// Geist and Geist Mono (SIL OFL) are served as web fonts, so every visitor sees the same type.

export const metadata: Metadata = {
  title: { default: "Zax Labs", template: "%s — Zax Labs" },
  description: "Zax Labs is the motion design studio of Zach Hawkins in Boise, Idaho: launch films, product renders, titles and animation.",
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
