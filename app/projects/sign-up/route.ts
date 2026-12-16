import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

/** POST /projects/sign-up  Hands the form to Fundraise, which checks it and emails the club a code to finish. */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 4000) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  try {
    const res = await fetch(`${FUNDRAISE_URL}/api/sign-up`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store", signal: AbortSignal.timeout(25000),
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "We couldn't send your code. Try again in a minute." }, { status: 502 });
  }
}
