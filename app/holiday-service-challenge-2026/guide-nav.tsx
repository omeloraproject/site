"use client";

import { useEffect, useRef, useState } from "react";

export type GuideLink = { id: string; label: string };

/** "On this page" outline. Plain anchor links; the current section gets highlighted as you scroll. */
export function GuideNav({ links, variant }: { links: GuideLink[]; variant: "sidebar" | "mobile" }) {
  const [active, setActive] = useState(links[0]?.id);
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const update = () => {
      // The current section is the last one whose top has passed a line just under the site header.
      const line = 140;
      let current = links[0]?.id;
      for (const { id } of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom, the last section is current even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = links[links.length - 1]?.id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
    };
  }, [links]);

  const list = (
    <ul>
      {links.map((l) => (
        <li key={l.id}>
          <a
            href={`#${l.id}`}
            aria-current={active === l.id ? "location" : undefined}
            onClick={() => { if (details.current) details.current.open = false; }}
          >
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );

  if (variant === "mobile") {
    return (
      <details className="hsg-toc-mobile" ref={details}>
        <summary>On this page</summary>
        <nav aria-label="On this page">{list}</nav>
      </details>
    );
  }
  return (
    <nav className="hsg-toc" aria-labelledby="hsg-toc-label">
      <p id="hsg-toc-label">On this page</p>
      {list}
    </nav>
  );
}
