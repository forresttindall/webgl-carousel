import { SITE } from "@/lib/seo";

/** The studio's social profiles (LinkedIn, Instagram), inline for single-row footers. */
export default function SocialLinks() {
  return (
    <span className="social-inline">
      {SITE.social.map((s) => (
        <a key={s.href} href={s.href} target="_blank" rel="noopener me">{s.label}</a>
      ))}
    </span>
  );
}
