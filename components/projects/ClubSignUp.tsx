"use client";

import { useEffect, useRef, useState } from "react";
import { Field, FieldRow, FormAlert, HelperAction, Lookup, SubmitArea } from "@omelora/sunrise/forms";
import type { ClubOption } from "@/lib/fundraise";

type Errors = Partial<Record<"club" | "clubName" | "clubLocation" | "name" | "email", string>>;

const TAKEN = "That club is already in. Ask its captain to send you an invite.";

/** The sign-up form on a project page. Fundraise emails them a link that finishes it. */
export function ClubSignUp({ projectId, club, signInUrl }: {
  projectId: string;
  /** From their club's own link, so there's no club to pick. */
  club: (ClubOption & { code: string }) | null;
  signInUrl: string;
}) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<ClubOption[]>([]);
  const [lookup, setLookup] = useState<"idle" | "looking" | "done" | "failed">("idle");
  const [picked, setPicked] = useState<ClubOption | null>(null);
  const [adding, setAdding] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [alert, setAlert] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (picked || query.trim().length < 2) return;
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      setLookup("looking");
      try {
        const res = await fetch(`/projects/clubs?q=${encodeURIComponent(query)}`, { signal: stop.signal });
        if (!res.ok) throw new Error();
        setOptions(((await res.json()) as { clubs: ClubOption[] }).clubs);
        setLookup("done");
      } catch {
        if (!stop.signal.aborted) { setOptions([]); setLookup("failed"); }
      }
    }, 250);
    return () => { clearTimeout(wait); stop.abort(); };
  }, [query, picked]);

  useEffect(() => { if (sentTo) done.current?.focus(); }, [sentTo]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]));
    const wrong: Errors = {};
    if (!club && adding) {
      if (!data.clubName) wrong.clubName = "Enter your club's name.";
      if (!data.clubLocation) wrong.clubLocation = "Enter your city and state.";
    } else if (!club && !picked) wrong.club = "Pick your club from the list, or add it.";
    else if (!club && picked?.taken) wrong.club = TAKEN;
    if (!data.name) wrong.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) wrong.email = "Enter a valid email address.";
    setErrors(wrong);
    setAlert("");
    if (Object.keys(wrong).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus());
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/projects/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, projectId, ...(club ? { code: club.code } : picked ? { teamId: picked.id } : {}) }),
      });
      const answer = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) setSentTo(data.email);
      else setAlert(answer.error ?? "We couldn't send your link. Try again in a minute.");
    } catch {
      setAlert("We couldn't send your link. Check your internet and try again.");
    }
    setBusy(false);
  }

  if (club?.taken) {
    return (
      <div className="ps-done">
        <h2 className="srf-title">{club.name} is in!</h2>
        <p className="srf-lede">Ask your club&apos;s captain to send you an invite. Are you the captain? <a href={signInUrl}>Sign in</a>.</p>
      </div>
    );
  }

  if (sentTo) {
    return (
      <div className="ps-done">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden><circle cx="32" cy="32" r="32" fill="#e8f5ff" /><path d="M18 23h28v19H18zM18 24l14 11 14-11" fill="none" stroke="#0a6fd1" strokeWidth="3" strokeLinejoin="round" /></svg>
        <h2 className="srf-title" ref={done} tabIndex={-1}>Check your email</h2>
        <p className="srf-lede">We sent a link to <strong>{sentTo}</strong>. Open it to finish signing up. Don&apos;t see it? Check your spam.</p>
        <HelperAction onClick={() => setSentTo("")}>Use a different email</HelperAction>
      </div>
    );
  }

  const status = picked || query.trim().length < 2 ? "" : lookup === "failed" ? "We can't load the list right now. Add your club instead." : lookup === "done" && !options.length ? "No clubs match. Add yours below." : "";

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <h2 className="srf-title">{club ? `Sign up ${club.name}` : "Sign up your club"}</h2>
      <p className="srf-lede">One leader signs up. It takes a minute, and you don&apos;t need an idea yet.</p>

      {club ? null : adding ? (
        <>
          <FieldRow>
            <Field label="Club name" required error={errors.clubName}>{(p) => <input {...p} name="clubName" maxLength={200} defaultValue={query} />}</Field>
            <Field label="City and state" required error={errors.clubLocation}>{(p) => <input {...p} name="clubLocation" maxLength={200} />}</Field>
          </FieldRow>
          <HelperAction onClick={() => { setAdding(false); setErrors({}); }}>Search the list instead</HelperAction>
        </>
      ) : (
        <Field label="School or club" required error={errors.club} action={<HelperAction onClick={() => { setAdding(true); setPicked(null); setErrors({}); }}>I don&apos;t see my club</HelperAction>}>
          {(p) => (
            <Lookup
              {...p}
              value={query}
              placeholder="Type your school's name"
              options={picked ? [] : query.trim().length < 2 ? [] : options.map((o) => ({ id: o.id, label: o.name, detail: o.taken ? "Already in" : o.location }))}
              onType={(text) => { setQuery(text); setPicked(null); setErrors((now) => ({ ...now, club: undefined })); }}
              onPick={(o) => {
                const found = options.find((c) => c.id === o.id) ?? null;
                setPicked(found);
                setQuery(o.label);
                setErrors((now) => ({ ...now, club: found?.taken ? TAKEN : undefined }));
              }}
              status={status}
            />
          )}
        </Field>
      )}
      <Field label="Your name" required error={errors.name}>{(p) => <input {...p} name="name" autoComplete="name" maxLength={120} />}</Field>
      <Field label="Email" required error={errors.email}>{(p) => <input {...p} name="email" type="email" autoComplete="email" maxLength={200} />}</Field>
      <Field label="Club Instagram" note="optional">{(p) => <input {...p} name="instagram" autoCapitalize="none" maxLength={60} placeholder="@yourclub" />}</Field>
      <div className="ps-trap" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {alert && <FormAlert>{alert}</FormAlert>}
      <SubmitArea label="Join this project" busyLabel="Sending your link…" busy={busy} caption="Free to join. We'll email you a link to finish." />
      <p className="ps-signin">Already signed up? <a href={signInUrl}>Sign in</a></p>
    </form>
  );
}
