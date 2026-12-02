"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuCheck, LuLoaderCircle } from "react-icons/lu";
import { avatarColor } from "@/lib/avatar";

const APPLY_URL = "https://form.fillout.com/t/2VfsyEfiduus";

type Person = { id: string; email: string | null; displayName: string; initials: string };
type Step =
  | { kind: "email" }
  | { kind: "looking" }
  | { kind: "not_found" }
  | { kind: "confirm"; person: Person }
  | { kind: "signing"; person: Person }
  | { kind: "done"; person: Person; already: boolean };

function availability(status: string, filled: number, total: number): string {
  if (status === "closed") return "This activity is closed.";
  if (total > 0) return `${Math.min(filled, total)} of ${total} spots filled`;
  return filled > 0 ? `${filled} signed up` : "Open to everyone";
}

/** Same flow as activities.omelora.org: find yourself by email, confirm, then continue in Bridge. */
export function SignUpCard({ activityId, status, slotsFilled, slotsTotal, recent, bridgeHref, note }: {
  activityId: string;
  status: "open" | "full" | "closed";
  slotsFilled: number;
  slotsTotal: number;
  recent: { id: string; name: string; initials: string }[];
  bridgeHref: string;
  /** Extra line under the sign up button, e.g. where the work happens. */
  note?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [error, setError] = useState("");
  const person = "person" in step ? step.person : null;
  const more = slotsFilled - recent.length;

  async function findMe(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStep({ kind: "looking" });
    try {
      const res = await fetch("/api/activities/lookup-person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { found?: boolean; person?: Person; error?: string };
      if (!res.ok) throw new Error(data.error || "We couldn't look up that email.");
      setStep(data.found && data.person ? { kind: "confirm", person: data.person } : { kind: "not_found" });
    } catch (err) {
      setStep({ kind: "email" });
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  async function confirm(p: Person) {
    setError("");
    setStep({ kind: "signing", person: p });
    try {
      const res = await fetch("/api/activities/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityId, email: p.email ?? email.trim() }),
      });
      const data = (await res.json()) as { alreadyClaimed?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || "Sign up failed.");
      setStep({ kind: "done", person: p, already: data.alreadyClaimed === true });
      router.refresh();
    } catch (err) {
      setStep({ kind: "confirm", person: p });
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  return (
    <aside className="act-side" aria-labelledby="act-side-title">
      <h2 id="act-side-title" className="act-side-title">{status === "open" ? "Join this activity" : "Availability"}</h2>
      <p className="act-status">{availability(status, slotsFilled, slotsTotal)}</p>
      <hr />

      {step.kind === "done" ? (
        <>
          <p className="act-done" role="status">
            <LuCheck aria-hidden /> {step.already ? "You're already signed up." : "You're signed up!"}
          </p>
          <a href={bridgeHref} className="act-btn">Continue in Bridge</a>
          {note && <p className="act-note">{note}</p>}
          <p className="act-note">Sign in with {person?.email ?? "your Omelora email"} to submit your work.</p>
        </>
      ) : status === "closed" ? (
        <>
          <p className="act-btn is-off">Sign ups are closed</p>
          <p className="act-note">Already signed up? <a href={bridgeHref}>Continue in Bridge</a></p>
        </>
      ) : status === "full" ? (
        <>
          <p className="act-btn is-off">This activity is full</p>
          <p className="act-note">Already signed up? <a href={bridgeHref}>Continue in Bridge</a></p>
        </>
      ) : person ? (
        <>
          <p className="act-side-q"><strong>Is this you?</strong></p>
          <div className="act-me">
            <span className={`act-dot ${avatarColor(person.id)}`} aria-hidden>{person.initials}</span>
            <div style={{ minWidth: 0 }}>
              <strong>{person.displayName}</strong>
              <small>{person.email}</small>
            </div>
          </div>
          <button type="button" className="act-btn" onClick={() => confirm(person)} disabled={step.kind === "signing"}>
            {step.kind === "signing" && <LuLoaderCircle className="animate-spin" aria-hidden />}
            {step.kind === "signing" ? "Signing you up…" : "Confirm sign up"}
          </button>
          <button type="button" className="act-link" onClick={() => { setStep({ kind: "email" }); setError(""); }}>
            Use a different email
          </button>
        </>
      ) : (
        <form onSubmit={findMe}>
          <label htmlFor="act-email">Sign up with your Omelora email</label>
          <input
            id="act-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (step.kind === "not_found") setStep({ kind: "email" }); }}
            placeholder="you@example.com"
          />
          <button type="submit" className="act-btn" disabled={step.kind === "looking"}>
            {step.kind === "looking" && <LuLoaderCircle className="animate-spin" aria-hidden />}
            {step.kind === "looking" ? "Finding you…" : "Sign up"}
          </button>
          {note && <p className="act-note">{note}</p>}
          {step.kind === "not_found" && (
            <p className="act-note" role="status">
              We couldn&apos;t find a volunteer profile for that email.{" "}
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer">Apply to join</a>
            </p>
          )}
          <p className="act-note">Already signed up? <a href={bridgeHref}>Continue in Bridge</a></p>
        </form>
      )}
      {error && <p role="alert" className="act-error">{error}</p>}

      {recent.length > 0 && (
        <>
          <hr />
          <h2>Recent sign ups</h2>
          <ul className="act-recent">
            {recent.map((r) => (
              <li key={r.id}>
                <span className={`act-dot ${avatarColor(r.id)}`} aria-hidden>{r.initials}</span>
                {r.name}
              </li>
            ))}
          </ul>
          {more > 0 && <p className="act-note">and {more} more</p>}
        </>
      )}
    </aside>
  );
}
