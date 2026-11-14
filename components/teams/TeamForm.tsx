"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { LuCheck as Check, LuCircleCheck as CheckCircle, LuLoaderCircle as Loader2 } from "react-icons/lu";
import { textColor, typography } from "@/styles/typography";

export type ProjectOption = { id: string; name: string; place: string | null; imageUrl: string | null };

const STEPS = ["Team information", "Choose a project", "Fundraising goal", "Organizer details"];

const input =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:border-bridge-action focus-visible:ring-2 focus-visible:ring-bridge-action/20";
const area =
  "min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-bridge-action focus-visible:ring-2 focus-visible:ring-bridge-action/20";

function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={`${typography.label} ${textColor.card}`}>{label}</label>
      {hint && <p className={`${typography.helper} mt-1 ${textColor.secondary}`}>{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** Four short steps. Nothing is saved until the last step, and new Teams wait for staff approval. */
export function TeamForm({ projects, organizationTypes, initialProjectId }: { projects: ProjectOption[]; organizationTypes: readonly string[]; initialProjectId: string | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [projectId, setProjectId] = useState(initialProjectId && projects.some((p) => p.id === initialProjectId) ? initialProjectId : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  /** Check the fields on the current step with the browser's own validation, plus the project choice. */
  function stepIsValid(): boolean {
    const form = formRef.current;
    if (!form) return false;
    const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[data-step="${step}"]`)];
    for (const f of fields) {
      if (!f.checkValidity()) {
        f.reportValidity();
        return false;
      }
    }
    if (step === 1 && !projectId) {
      setError("Choose a project for your Team.");
      return false;
    }
    if (step === 0) {
      const logo = form.querySelector<HTMLInputElement>('input[name="logo"]')?.files?.[0];
      if (logo && logo.size > 3 * 1024 * 1024) {
        setError("The logo must be 3 MB or smaller.");
        return false;
      }
    }
    return true;
  }

  function next() {
    setError("");
    if (stepIsValid()) setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (step < STEPS.length - 1) return next();
    if (!stepIsValid()) return;
    setSaving(true);
    try {
      const data = new FormData(e.currentTarget);
      data.set("projectId", projectId);
      const res = await fetch("/teams/new/submit", { method: "POST", body: data });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "We couldn't save your Team. Please try again.");
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border-2 border-border bg-background p-6 text-center sm:p-8">
        <CheckCircle className="mx-auto h-10 w-10 text-emerald-600" aria-hidden />
        <h2 className={`${typography.sectionTitle} mt-3 ${textColor.primary}`}>Your Team has been submitted!</h2>
        <p className={`${typography.body} mx-auto mt-2 max-w-md ${textColor.secondary}`}>
          Omelora will review the details before publishing your page.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/projects" className={`inline-flex h-10 items-center rounded-md px-4 ${typography.button} ${typography.buttonSecondary}`}>Explore projects</Link>
          <Link href="/teams" className={`inline-flex h-10 items-center rounded-md px-4 ${typography.button} ${typography.buttonPrimary}`}>Explore Teams</Link>
        </div>
      </div>
    );
  }

  const show = (i: number) => (step === i ? "space-y-5" : "hidden");

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="rounded-xl border-2 border-border bg-background p-4 sm:p-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
        {STEPS.map((title, i) => (
          <li key={title} aria-current={i === step ? "step" : undefined}>
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-bridge-action" : "bg-muted"}`} />
            <p className={`${typography.helper} mt-2 hidden sm:block ${i === step ? "font-medium text-foreground" : textColor.secondary}`}>
              {i < step && <Check className="mr-1 inline h-3.5 w-3.5 text-bridge-action" aria-hidden />}
              {title}
            </p>
          </li>
        ))}
      </ol>
      <p className={`${typography.status} mt-5 uppercase ${textColor.secondary}`}>
        Step {step + 1} of {STEPS.length}: {STEPS[step]}
      </p>

      {/* Hidden from people. Bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className={`mt-4 ${show(0)}`}>
        <Field label="Team name" htmlFor="name">
          <input id="name" name="name" data-step="0" required minLength={2} maxLength={80} placeholder="Columbia Circle K" className={input} />
        </Field>
        <Field label="Team description" hint="Who you are and what brings you together." htmlFor="description">
          <textarea id="description" name="description" data-step="0" required minLength={10} maxLength={1000} placeholder="We're coming together to help children access the resources they need to learn." className={area} />
        </Field>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Organization type" hint="Optional." htmlFor="organizationType">
            <select id="organizationType" name="organizationType" data-step="0" defaultValue="" className={input}>
              <option value="">Choose one</option>
              {organizationTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="School or organization name" hint="Optional." htmlFor="organizationName">
            <input id="organizationName" name="organizationName" data-step="0" maxLength={120} placeholder="Columbia University" className={input} />
          </Field>
          <Field label="City" htmlFor="city">
            <input id="city" name="city" data-step="0" required maxLength={80} autoComplete="address-level2" className={input} />
          </Field>
          <Field label="Country" htmlFor="country">
            <input id="country" name="country" data-step="0" required maxLength={80} autoComplete="country-name" className={input} />
          </Field>
        </div>
        <Field label="Team logo" hint="Optional. PNG, JPG, WebP or GIF, up to 3 MB." htmlFor="logo">
          <input id="logo" name="logo" data-step="0" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className={`${typography.metadata} block w-full ${textColor.secondary} file:mr-3 file:h-9 file:rounded-md file:border file:border-border file:bg-[#F8F8F8] file:px-3 file:text-sm file:font-medium file:text-foreground hover:file:bg-[#F0F0F0]`} />
        </Field>
      </div>

      <div className={`mt-4 ${show(1)}`}>
        {projects.length === 0 ? (
          <p className={`${typography.metadata} rounded-lg border border-dashed border-border p-5 ${textColor.secondary}`}>No projects are open for Teams right now. Check back soon.</p>
        ) : (
          <fieldset>
            <legend className={`${typography.metadata} ${textColor.secondary}`}>Pick the verified Omelora project your Team will support.</legend>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {projects.map((p) => {
                const selected = projectId === p.id;
                return (
                  <label key={p.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${selected ? "border-bridge-action bg-bridge-action-soft" : "border-border hover:border-sky-300"}`}>
                    <input type="radio" name="projectChoice" value={p.id} checked={selected} onChange={() => { setProjectId(p.id); setError(""); }} className="sr-only" />
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                      {p.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`${typography.cardTitle} ${textColor.card}`}>{p.name}</p>
                      {p.place && <p className={`${typography.helper} truncate ${textColor.secondary}`}>{p.place}</p>}
                    </div>
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-bridge-action bg-bridge-action" : "border-border"}`}>
                      {selected && <Check className="h-3 w-3 text-white" aria-hidden />}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </div>

      <div className={`mt-4 ${show(2)}`}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Fundraising goal (USD)" hint="What your Team hopes to raise. The project may need more." htmlFor="goal">
            <div className="relative">
              <span className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm ${textColor.secondary}`}>$</span>
              <input id="goal" name="goal" data-step="2" type="number" inputMode="numeric" required min={10} max={100000} step={1} placeholder="500" className={`${input} pl-7`} />
            </div>
          </Field>
          <Field label="Target date" hint="Optional." htmlFor="targetDate">
            <input id="targetDate" name="targetDate" data-step="2" type="date" min={today} className={input} />
          </Field>
        </div>
        <Field label="Why is your Team supporting this project?" hint="Optional. This shows on your Team page." htmlFor="why">
          <textarea id="why" name="why" data-step="2" maxLength={1000} className={area} />
        </Field>
      </div>

      <div className={`mt-4 ${show(3)}`}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Organizer name" htmlFor="organizerName">
            <input id="organizerName" name="organizerName" data-step="3" required minLength={2} maxLength={100} autoComplete="name" className={input} />
          </Field>
          <Field label="Email" htmlFor="organizerEmail">
            <input id="organizerEmail" name="organizerEmail" data-step="3" type="email" required maxLength={200} autoComplete="email" className={input} />
            <p className={`${typography.helper} mt-1.5 ${textColor.secondary}`}>Kept private. If you volunteer with Omelora, use the same email.</p>
          </Field>
        </div>
        <p className={`${typography.helper} ${textColor.secondary}`}>Omelora reviews every Team before its page goes live.</p>
      </div>

      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
        {step > 0 ? (
          <button type="button" onClick={() => { setError(""); setStep((s) => s - 1); }} className={`inline-flex h-10 items-center rounded-md px-4 ${typography.button} ${typography.buttonSecondary}`}>
            Back
          </button>
        ) : <span />}
        <button type="submit" disabled={saving || (step === 1 && projects.length === 0)} className={`inline-flex h-10 items-center gap-2 rounded-md px-5 ${typography.button} ${typography.buttonPrimary} disabled:opacity-50`}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {step < STEPS.length - 1 ? "Continue" : saving ? "Submitting…" : "Submit Team"}
        </button>
      </div>
    </form>
  );
}
