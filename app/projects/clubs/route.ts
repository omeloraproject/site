import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

/** GET /projects/clubs?q=…  Club names for the sign-up form, from Fundraise. */
export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 80);
  try {
    const res = await fetch(`${FUNDRAISE_URL}/api/clubs?q=${encodeURIComponent(q)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "Couldn't look up clubs" }, { status: 502 });
  }
}
