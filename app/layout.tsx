import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Nav from "@/components/Nav";
import "./styles/shared.css";

// Open-licensed fallbacks (SIL OFL) for PP Neue Machina and SF Mono, which only load from the visitor's machine.
const interTight = localFont({
  src: "./fonts/inter-tight-var.woff2",
  weight: "100 900",
  variable: "--font-inter-tight",
  display: "swap",
});
const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-var.woff2",
  weight: "100 800",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Zax Labs", template: "%s — Zax Labs" },
  description: "Zax Labs is the motion design studio of Zach Hawkins in Boise, Idaho: launch films, product renders, titles and animation.",
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
