import { NextResponse, after } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { registerCampaignTeam } from "@/lib/teams";
import { HOLIDAY_CHALLENGE_2026 as C } from "@/lib/campaigns/holiday-service-challenge-2026";
import { holidaySignupEmail } from "@/lib/campaigns/holiday-signup-email";
import { sendEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * POST /holiday-service-challenge-2026/register  { clubName, leaderEmail }
 * Registers a club for the challenge and links it to every campaign project from server config.
 * Repeat calls are safe. The response never echoes the email.
 * After a successful save, the leader gets a thank-you email (sent after the response, so a mail failure never fails the signup).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  // Bots fill the hidden "website" field. Answer as if it worked and save nothing.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const clubName = clean(body.clubName, 80);
  const leaderEmail = clean(body.leaderEmail, 200).toLowerCase();
  if (clubName.length < 2) return NextResponse.json({ error: "Enter your club name." }, { status: 400 });
  if (!EMAIL_RE.test(leaderEmail)) return NextResponse.json({ error: "Enter a valid email for your club leader." }, { status: 400 });

  try {
    await registerCampaignTeam({
      campaign: C.airtableCampaign,
      clubName,
      leaderEmail,
      projectIds: C.projects.flatMap((p) => (p.projectId ? [p.projectId] : [])),
      targetDate: C.endDate,
    });
    // Show the new club in "Participating teams" on the next page load.
    revalidateTag(C.rosterTag, { expire: 0 });
    revalidatePath(C.path);
    after(async () => {
      try {
        await sendEmail({ to: leaderEmail, replyTo: C.organizer.email, ...holidaySignupEmail(clubName) });
      } catch (error) {
        console.error("[holiday-2026/register] email", error instanceof Error ? error.message : error);
      }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[holiday-2026/register]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We couldn't save your registration. Please try again." }, { status: 500 });
  }
}
