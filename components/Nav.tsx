"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Logo from "./Logo";

/** Landing pages: same sections, so in-page links and scroll spy work on each. */
const LANDINGS = ["/", "/business", "/freelance"];

const LINKS = [
  { id: "work", n: "01", label: "Work" },
  { id: "lab", n: "02", label: "Lab" },
  { id: "about", n: "03", label: "About", hideSm: true },
];

/** Floating pill nav: gliding highlight, scroll spy and hide-on-scroll on the home page. */
export default function Nav() {
  const pathname = usePathname();
  const isHome = LANDINGS.includes(pathname);
  const [active, setActive] = useState(isHome ? 0 : -1);
  const [hidden, setHidden] = useState(false);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const glideRef = useRef<HTMLSpanElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  // the glide follows the hovered link and rests on the active one
  const moveTo = useCallback((i: number) => {
    const g = glideRef.current, el = linkRefs.current[i];
    if (!g) return;
    if (!el) { g.style.opacity = "0"; return; }
    g.style.width = el.offsetWidth + "px";
    g.style.transform = `translateX(${el.offsetLeft}px)`;
    g.style.opacity = "1";
  }, []);

  useEffect(() => {
    if (!isHome) { setActive(-1); setHidden(false); return; }
    const sections = LINKS.map((l) => document.getElementById(l.id));
    const spy = () => {
      const y = scrollY + innerHeight * 0.4;
      let cur = 0;
      sections.forEach((s, i) => { if (s && s.offsetTop <= y) cur = i; });
      if (cur !== activeRef.current) { setActive(cur); moveTo(cur); }
    };
    // hide while scrolling down, reveal on the way up
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (y > 120 && y > lastY + 2) setHidden(true);
      if (y < lastY - 2 || y < 120) setHidden(false);
      lastY = y;
      spy();
    };
    spy();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [isHome, moveTo]);

  useEffect(() => {
    const onResize = () => moveTo(activeRef.current);
    const t = setTimeout(onResize, 900);
    addEventListener("resize", onResize);
    return () => { clearTimeout(t); removeEventListener("resize", onResize); };
  }, [moveTo, isHome]);

  // smooth in-page scrolling on the home page
  const scrollToId = (id: string) => (e: MouseEvent) => {
    const t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.offsetTop, behavior: "smooth" });
    history.replaceState(null, "", id === "top" ? pathname : `#${id}`);
  };

  return (
    <nav className={`nav${hidden ? " is-hidden" : ""}`} aria-label="Primary">
      <div className="nav-pill">
        {/* the logo always means the home page; only there does it just scroll back to the top */}
        {pathname === "/" ? (
          <a className="nav-mark" href="#top" onClick={scrollToId("top")} aria-label="Zax Labs — home"><Logo /></a>
        ) : (
          <Link className="nav-mark" href="/" aria-label="Zax Labs — home"><Logo /></Link>
        )}
        <span className="nav-sep" aria-hidden="true" />
        <div className="nav-links" onMouseLeave={() => moveTo(active)}>
          <span className="nav-glide" ref={glideRef} aria-hidden="true" />
          {LINKS.map((l, i) => {
            const props = {
              className: `nav-link${i === active ? " is-active" : ""}`,
              ref: (el: HTMLAnchorElement | null) => { linkRefs.current[i] = el; },
              onMouseEnter: () => moveTo(i),
              "data-hide-sm": l.hideSm ? "" : undefined,
            };
            const inner = <><i>{l.n}</i>{l.label}</>;
            return isHome ? (
              <a key={l.id} href={`#${l.id}`} onClick={scrollToId(l.id)} {...props}>{inner}</a>
            ) : (
              <Link key={l.id} href={`/#${l.id}`} {...props}>{inner}</Link>
            );
          })}
        </div>
        <Link
          className={`nav-cta${isHome ? "" : " is-current"}`}
          href="/contact"
          aria-current={isHome ? undefined : "page"}
        >
          Contact<b aria-hidden="true"><span>&#8599;</span></b>
        </Link>
      </div>
    </nav>
  );
}
