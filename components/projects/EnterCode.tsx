"use client";

import { useState } from "react";
import { Field, FormAlert, HelperAction, SubmitArea } from "@omelora/sunrise/forms";

/** The box for the 6-digit code from the sign-up email. Goes ahead by itself once all six are typed. */
export function EnterCode({ email, next, onBack, onResend }: { email: string; next: string; onBack: () => void; onResend?: () => Promise<boolean> }) {
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check(value: string) {
    if (value.length !== 6) return setError("Enter all 6 numbers.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/projects/code", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code: value, next }),
      });
      const answer = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      // Fundraise signs them in and adds the club. The button stays busy until that page opens.
      if (answer.url) return window.location.assign(answer.url);
      setError(answer.error ?? "We couldn't check your code. Try again in a minute.");
    } catch {
      setError("We couldn't check your code. Check your internet and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void check(code); }} noValidate className="ps-code">
      <h2 className="srf-title">Enter your code</h2>
      <p className="srf-lede">We emailed a 6-digit code to <strong>{email}</strong>. Don&apos;t see it? Check your spam.</p>
      <Field label="Code" required>
        {(p) => (
          <input
            {...p} name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={7} value={code}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCode(value);
              setError("");
              if (value.length === 6 && value !== code && !busy) void check(value);
            }}
          />
        )}
      </Field>
      {error && <FormAlert>{error}</FormAlert>}
      <SubmitArea label="Finish signing up" busyLabel="Adding your club…" busy={busy} />
      <div className="ps-code-back">
        {onResend ? (resent ? <span className="ps-code-sent">Sent. Use the newest code.</span> : <HelperAction onClick={async () => { if (await onResend()) setResent(true); }}>Send a new code</HelperAction>) : null}
        <HelperAction onClick={onBack}>Change your email or answers</HelperAction>
      </div>
    </form>
  );
}
