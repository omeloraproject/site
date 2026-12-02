import { NextResponse } from "next/server";
import { findPersonByEmail } from "@/lib/activities";

export const dynamic = "force-dynamic";

/** Find a volunteer by email so they can confirm it's them. POST { email } */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    const person = await findPersonByEmail(email);
    if (!person) return NextResponse.json({ found: false, person: null });
    return NextResponse.json({
      found: true,
      person: { id: person.id, email: person.email, displayName: person.displayName, initials: person.initials },
    });
  } catch (error) {
    console.error("[api/activities/lookup-person] failed", error);
    return NextResponse.json({ error: "We couldn't look up that email. Try again." }, { status: 500 });
  }
}
