import { NextResponse } from "next/server";
import { findPersonByEmail } from "@/lib/activities";

export const dynamic = "force-dynamic";

/** Say if an email belongs to a volunteer. Never answers with who it is, since anyone can ask. POST { email } */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    const person = await findPersonByEmail(email);
    return NextResponse.json({ found: !!person });
  } catch (error) {
    console.error("[api/activities/lookup-person] failed", error);
    return NextResponse.json({ error: "We couldn't look up that email. Try again." }, { status: 500 });
  }
}
