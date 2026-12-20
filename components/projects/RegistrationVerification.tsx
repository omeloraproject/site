"use client";

import { typography } from "@omelora/sunrise";
import { useEffect, useRef, useState } from "react";
import { Button, Input } from "@omelora/sunrise";

type Props = {
  email: string;
  next: string;
  registrationUrl: string;
};

export function RegistrationVerification({
  email,
  next,
  registrationUrl,
}: Props) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const checking = useRef(false);

  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setTimeout(
      () => setCooldown(value => Math.max(0, value - 1)),
      1000
    );

    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function resend() {
    if (cooldown > 0 || resending || busy) return;

    setResending(true);
    setError("");
    setNotice("");

    try {
      const token = new URL(
        next,
        registrationUrl
      ).searchParams.get("t");

      const response = await fetch("/api/registration-resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ?? "Couldn't resend your code."
        );
      }

      setCode("");
      setCooldown(60);
      setNotice("A new code is on its way. Use the newest email.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't resend your code."
      );
    } finally {
      setResending(false);
    }
  }


  async function verify(value: string) {
    if (checking.current || resending || value.length !== 6) return;

    checking.current = true;
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/registration-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: value, next }),
      });

      const result = await response.json();

      if (!response.ok || !result.path) {
        throw new Error(
          result.error ?? "Couldn't verify your code."
        );
      }

      if (!result.path.startsWith("/api/auth/callback/email?")) {
        throw new Error("Invalid verification destination.");
      }

      window.location.assign(
        new URL(result.path, registrationUrl).href
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      checking.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={event => {
        event.preventDefault();
        void verify(code);
      }}
    >
      <div className="text-center space-y-2">
        <h3 className={typography.sectionTitle}>
          Check your email
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We sent a six-digit verification code to{" "}
          <span className="font-medium text-foreground">
            {email}
          </span>.
        </p>
      </div>

      <Input
        label="Verification code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        autoFocus
        required
        disabled={busy || resending}
        className="text-center text-2xl font-semibold tracking-[0.3em]"
        value={code}
        onChange={event => {
          const value = event.target.value
            .replace(/[^0-9]/g, "")
            .slice(0, 6);

          setCode(value);
          setError("");

          if (value.length === 6) {
            void verify(value);
          }
        }}
      />

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={busy || resending || code.length !== 6}
      >
        {busy ? "Verifying..." : "Verify email"}
      </Button>

      {notice && (
        <p role="status" className="text-center text-sm">
          {notice}
        </p>
      )}

      <div className="flex flex-col items-center gap-2">
        <p className="text-center text-xs text-muted-foreground">
          Can't find your code? Check your spam folder.
        </p>

        <Button
          type="button"
          variant="outline"
          disabled={busy || resending || cooldown > 0}
          onClick={() => void resend()}
        >
          {resending
            ? "Sending..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </Button>
      </div>
    </form>
  );
}
