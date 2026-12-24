import { Card, typography, buttonClasses } from "@omelora/sunrise";
import Link from "next/link";
import { JOIN_PATH } from "@/lib/volunteering";
import { iconColor } from "@omelora/sunrise/org-link";

export function SignUpCard({
  status, slotsFilled, slotsTotal, recent, bridgeHref, note,
}: {
  activityId: string;
  status: "open" | "full" | "closed";
  slotsFilled: number;
  slotsTotal: number;
  recent: { id: string; name: string; initials: string }[];
  bridgeHref: string;
  note?: string | null;
}) {
  const availability = status === "closed"
    ? "This activity is closed."
    : status === "full"
      ? "This activity is full."
      : slotsTotal > 0
        ? `${Math.min(slotsFilled, slotsTotal)} of ${slotsTotal} spots filled`
        : slotsFilled > 0
          ? `${slotsFilled} signed up`
          : "Be the first to join";

  return (
    <aside className="act-side-wrap" aria-labelledby="act-side-title">
      <Card className="act-side">
        <h2 id="act-side-title" className={typography.sectionTitle}>
          {status === "open" ? "Join this activity" : "Availability"}
        </h2>
        <p className="act-status">{availability}</p>
        <hr />
        <a href={bridgeHref}
          className={buttonClasses({ className: "act-signup-button" })}>
          Continue in Bridge
        </a>
        <p className="act-note">
          {status === "open"
            ? note || "Sign in to Bridge to register for this activity."
            : "Already signed up? You can still open it in Bridge."}
        </p>
        {status === "open" && <p className="act-note">New to Omelora? <Link href={JOIN_PATH}>Join as a volunteer</Link> first.</p>}
        {recent.length > 0 && (
          <>
            <hr />
            <h2 className={typography.sectionTitle}>Recent sign ups</h2>
            <ul className="act-recent">
              {recent.map(r => (
                <li key={r.id}>
                  <span className="act-dot" style={{ background: iconColor(r.id) }} aria-hidden>
                    {r.initials}
                  </span>
                  {r.name}
                </li>
              ))}
            </ul>
            {slotsFilled > recent.length && (
              <p className="act-note">and {slotsFilled - recent.length} more</p>
            )}
          </>
        )}
      </Card>
    </aside>
  );
}
