import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import { INDEXABLE, ORG_ID, PERSON_ID, SITE, SITE_URL } from "@/lib/seo";
import "./styles/shared.css";

// Geist and Geist Mono (SIL OFL) are served as web fonts, so every visitor sees the same type.

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name} | Video and Motion Design Studio`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.founder }],
  creator: SITE.founder,
  publisher: SITE.legalName,
  category: "design",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale, url: "/" },
  twitter: { card: "summary_large_image" },
  robots: INDEXABLE
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 } }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
};

// site-wide structured data: the studio, its founder and the website (mirrors the live zaxlabs.com graph)
const SITE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": ORG_ID,
      name: SITE.name,
      legalName: SITE.legalName,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/apple-icon.png`,
      image: `${SITE_URL}/opengraph-image`,
      description: SITE.description,
      email: SITE.email,
      address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.country },
      areaServed: [{ "@type": "Country", name: "United States" }, "Worldwide"],
      founder: { "@id": PERSON_ID },
      knowsAbout: SITE.knowsAbout,
      sameAs: SITE.sameAs,
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE.founder,
      jobTitle: SITE.founderTitle,
      url: `${SITE_URL}/freelance`,
      image: `${SITE_URL}/about/zach.png`,
      worksFor: { "@id": ORG_ID },
      sameAs: [SITE.sameAs[0]],
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE.name, publisher: { "@id": ORG_ID }, inLanguage: "en-US" },
  ],
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <JsonLd data={SITE_LD} />
        <Nav />
        {children}
      </body>
    </html>
  );
}
