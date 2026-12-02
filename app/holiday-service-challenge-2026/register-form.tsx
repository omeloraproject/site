"use client";

import { useState } from "react";

/** Two-field club signup for the Holiday Service Challenge. */
export function RegisterForm({ givebutterUrl, meetingUrl }: { givebutterUrl: string | null; meetingUrl: string }) {
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "saving") return;
    const form = new FormData(e.currentTarget);
    setState("saving");
    setError("");
    try {
      const res = await fetch("/holiday-service-challenge-2026/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubName: form.get("clubName"),
          leaderEmail: form.get("leaderEmail"),
          website: form.get("website"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "We couldn't save your registration. Please try again.");
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't save your registration. Please try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="hsc-done" role="status">
        <p>Your club is registered. Next, schedule a meeting with us, using your club name as the title, and create your fundraiser on Givebutter.</p>
        <div className="hsc-done-actions">
          <a className="hsc-btn is-primary" href={meetingUrl} target="_blank" rel="noopener noreferrer">Schedule a meeting</a>
          {givebutterUrl && <a className="hsc-btn is-secondary" href={givebutterUrl} target="_blank" rel="noopener noreferrer">Create your fundraiser</a>}
        </div>
      </div>
    );
  }

  return (
    <form className="hsc-form" onSubmit={submit} noValidate>
      <div className="hsc-field">
        <label htmlFor="hsc-club">Club name</label>
        <input id="hsc-club" name="clubName" type="text" autoComplete="organization" required minLength={2} maxLength={80} />
      </div>
      <div className="hsc-field">
        <label htmlFor="hsc-email">Club leader email</label>
        <input id="hsc-email" name="leaderEmail" type="email" autoComplete="email" required maxLength={200} />
      </div>
      <input className="hsc-hp" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="hsc-btn is-primary" disabled={state === "saving"}>
        {state === "saving" ? "Registering…" : "Register my club"}
      </button>
      {error && <p className="hsc-error" role="alert">{error}</p>}
    </form>
  );
}
