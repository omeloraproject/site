import { NextResponse } from "next/server";
import { createRecord, updateRecord } from "@/lib/airtable";
import { findPersonByEmail, isOccupyingClaim, loadActivity } from "@/lib/activities";

export const dynamic = "force-dynamic";

/** One sign up at a time per activity, so two people can't take the last spot. */
const tails = new Map<string, Promise<void>>();
async function withLock<T>(key: string, work: () => Promise<T>): Promise<T> {
  const previous = tails.get(key) ?? Promise.resolve();
  let release = () => {};
  const tail = previous.then(() => new Promise<void>((resolve) => (release = resolve)));
  tails.set(key, tail);
  await previous;
  try {
    return await work();
  } finally {
    release();
    if (tails.get(key) === tail) tails.delete(key);
  }
}

/**
 * Create or reactivate a Claim for the volunteer with this email.
 * POST { activityId, email }. Same rules as activities.omelora.org.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { activityId?: unknown; email?: unknown } | null;
  const activityId = typeof body?.activityId === "string" ? body.activityId.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^rec[a-z0-9]+$/i.test(activityId) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid activity and email address." }, { status: 400 });
  }

  try {
    const person = await findPersonByEmail(email);
    if (!person) return NextResponse.json({ error: "Volunteer profile not found." }, { status: 404 });

    return await withLock(activityId, async () => {
      const loaded = await loadActivity(activityId);
      if (!loaded) return NextResponse.json({ error: "Activity not found." }, { status: 404 });
      const { activity, claims } = loaded;
      if (activity.status === "closed") return NextResponse.json({ error: "This activity is closed." }, { status: 409 });

      const mine = claims
        .filter((c) => c.personId === person.id && c.activityId === activityId)
        .sort((a, b) => b.createdTime.localeCompare(a.createdTime));

      // Someone already signed up can retry, even when their spot made it full.
      if (mine.some((c) => isOccupyingClaim(c.status))) return NextResponse.json({ ok: true, alreadyClaimed: true });
      if (activity.status === "full") return NextResponse.json({ error: "This activity is full." }, { status: 409 });

      const cancelled = mine.find((c) => c.status.trim().toLowerCase() === "cancelled");
      if (cancelled) {
        await updateRecord("Sign Ups", cancelled.id, { Status: "Claimed" });
      } else {
        await createRecord("Sign Ups", {
          "Linked Person": [person.id],
          "Linked Activity": [activityId],
          Status: "Claimed",
          "Claimed Date": new Date().toISOString(),
        });
      }
      return NextResponse.json({ ok: true, alreadyClaimed: false }, { status: cancelled ? 200 : 201 });
    });
  } catch (error) {
    console.error("[api/activities/sign-up] failed", error);
    return NextResponse.json({ error: "Unable to sign up right now. Please try again." }, { status: 500 });
  }
}
