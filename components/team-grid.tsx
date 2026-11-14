"use client";

import { useEffect, useState } from "react";
import type { TeamMember } from "@/lib/team";

/** Link-friendly id for a member's bio, e.g. "alishba-faraz" for /team#alishba-faraz. */
const bioSlug = (m: TeamMember) => m.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Team members in a grid. Members with a Bio in Airtable get a Read bio link that opens it.
 *  Each bio has its own shareable URL: /team#<name>. */
export function TeamGrid({ members }: { members: TeamMember[] }) {
  const [open, setOpen] = useState<TeamMember | null>(null);

  // Open the bio named in the URL hash, on load and when the hash changes (including Back and Forward).
  useEffect(() => {
    const sync = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      setOpen(members.find((m) => m.bio && bioSlug(m) === slug) ?? null);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [members]);

  const close = () => {
    setOpen(null);
    if (window.location.hash) history.pushState(null, "", window.location.pathname + window.location.search);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <ul className="home-team">
        {members.map((member) => (
          <li key={member.id} className="home-member">
            <Photo member={member} />
            <p className="home-member-name">{member.name}</p>
            {member.title && <p className="home-member-title">{member.title}</p>}
            {member.bio && (
              <a href={`#${bioSlug(member)}`} className="home-member-bio-btn ft-deacon">
                Read bio
              </a>
            )}
          </li>
        ))}
      </ul>

      {open && (
        <div className="home-bio-backdrop" onClick={close}>
          <div
            className="home-bio"
            role="dialog"
            aria-modal="true"
            aria-label={`${open.name} bio`}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="home-bio-close" aria-label="Close" onClick={close}>
              ×
            </button>
            <Photo member={open} />
            <p className="home-member-name">{open.name}</p>
            {open.title && <p className="home-member-title">{open.title}</p>}
            <p className="home-bio-text">{open.bio}</p>
          </div>
        </div>
      )}
    </>
  );
}

function Photo({ member }: { member: TeamMember }) {
  return (
    <div className="home-member-photo">
      {member.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={member.photoUrl} alt={member.name} />
      ) : (
        <span>{member.name.charAt(0)}</span>
      )}
    </div>
  );
}
