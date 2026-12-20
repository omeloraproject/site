"use client";

import { useEffect, useRef, useState } from "react";
import { RegistrationForm } from "@omelora/sunrise/registration-form";

type Context = Omit<
  React.ComponentProps<typeof RegistrationForm>,
  "submit" | "onComplete" | "supportEmail"
>;
import { Button, typography } from "@omelora/sunrise";
import { RegistrationVerification } from "./RegistrationVerification";

type Props = {
  projectName: string;
  registrationUrl: string;
};

export function RegistrationModal({
  projectName,
  registrationUrl,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [context, setContext] = useState<Context | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [verification, setVerification] = useState<{
    email: string;
    next: string;
  } | null>(null);

  const submittedEmail = useRef("");


  const cachedContext = useRef<Context | null>(null);
  const loadingRequest = useRef(false);

  async function loadContext() {
    if (cachedContext.current || loadingRequest.current) return;
    loadingRequest.current = true;
    setLoading(true);
    setError("");

    try {
      const url = new URL(window.location.href);
      const slug = url.pathname.split("/").filter(Boolean).pop() ?? "";
      const code = url.searchParams.get("team") ??
        url.searchParams.get("club") ?? "";

      const query = new URLSearchParams({ slug, code });
      const response = await fetch(`/api/registration-context?${query}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Couldn't load registration.");
        return;
      }

      cachedContext.current = data;
      setContext(data);
    } catch {
      setError("Couldn't load registration. Please try again.");
    } finally {
      loadingRequest.current = false;
      setLoading(false);
    }
  }

  async function submitRegistration(form: FormData) {
    if (!context) throw new Error("Registration is not ready.");

    submittedEmail.current = String(
      form.get("email") ?? context.email ?? ""
    ).trim().toLowerCase();


    const response = await fetch("/api/registration-submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(form.entries()),
        projectId: context.project.id,
        code: context.code,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error ?? "Couldn't submit registration.");
    }

    if (
      typeof result.next !== "string" ||
      !result.next.startsWith("/register/finish?t=") ||
      !/^[A-Za-z0-9_-]{43}$/.test(
        result.next.slice("/register/finish?t=".length)
      )
    ) {
      throw new Error("Couldn't start email verification.");
    }

    return result.next;
  }

  function sync() {
    const url = new URL(window.location.href);
    const open = url.searchParams.get("register") === "true" ||
      (url.searchParams.get("register") !== "false" &&
        (url.searchParams.has("team") || url.searchParams.has("club")));

    if (open && !dialog.current?.open) {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLElement>(
        "#registration-title"
      )?.focus({ preventScroll: true });
      void loadContext();
    } else if (!open && dialog.current?.open) {
      dialog.current.close();
    }
  }

  useEffect(() => {
    sync();

    // Prepare registration while the visitor reads the project.
    const preload = window.setTimeout(() => {
      void loadContext();
    }, 300);

    window.addEventListener("popstate", sync);
    return () => {
      window.clearTimeout(preload);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  function open() {
    const url = new URL(window.location.href);
    url.searchParams.set("register", "true");
    window.history.pushState(null, "", url);
    sync();
  }

  function close() {
    const url = new URL(window.location.href);
    url.searchParams.set("register", "false");
    window.history.replaceState(null, "", url);
    dialog.current?.close();
  }

  return (
    <>
      <button
        type="button"
        className="pd-register is-sign-up"
        onClick={open}
      >
        Fundraise with your club
      </button>

      <dialog
        ref={dialog}
        className="project-registration-dialog"
        aria-labelledby="registration-title"
        onCancel={e => {
          e.preventDefault();
          close();
        }}
        onClick={e => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="project-registration-panel">
          <header className="project-registration-header">
            <h2 id="registration-title" tabIndex={-1} className={typography.sectionTitle}>
              Fundraise with your club
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close registration"
              onClick={close}
            >
              ×
            </Button>
          </header>

          <div className="project-registration-body">
            <p className="project-registration-project">
              {projectName}
            </p>

            {loading && (
              <p role="status" className="py-6 text-center text-sm">
                Loading registration...
              </p>
            )}

            {error && (
              <div className="space-y-4">
                <p role="alert" className="text-sm">{error}</p>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void loadContext()}
                >
                  Try again
                </Button>
                <a href={registrationUrl} className="block text-center text-sm">
                  Open registration in Fundraise
                </a>
              </div>
            )}

            {verification && (
              <RegistrationVerification
                email={verification.email}
                next={verification.next}
                registrationUrl={registrationUrl}
              />
            )}

            {!verification && context && !loading && !error && (
              <>
                <RegistrationForm
                  {...context}
                  supportEmail="contact@omelora.org"
                  submit={submitRegistration}
                  onComplete={destination => {
                    setVerification({
                      email: submittedEmail.current,
                      next: destination,
                    });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
