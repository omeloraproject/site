import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

/** POST /projects/code  Asks Fundraise if a sign-up code is right. Answers with the address that signs them in. */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 8000) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  try {
    const res = await fetch(`${FUNDRAISE_URL}/api/code`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const answer = (await res.json()) as { path?: string; error?: string };
    return NextResponse.json(answer.path?.startsWith("/api/auth/") ? { url: FUNDRAISE_URL + answer.path } : { error: answer.error }, { status: res.status });
  } catch {
    return NextResponse.json({ error: "We couldn't check your code. Try again in a minute." }, { status: 502 });
  }
}
