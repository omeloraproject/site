import { NextResponse } from "next/server";
import { createTeam, isOpenProject, ORGANIZATION_TYPES } from "@/lib/teams";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const LOGO_MAX_BYTES = 3 * 1024 * 1024;

const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * POST /teams/new/submit (multipart form)
 * Saves a Team as Pending Approval with its first Team Projects row.
 * Nothing is public until staff set the Team's Status to Approved in Airtable.
 */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Bots fill the hidden "website" field. Answer as if it worked and save nothing.
  if (clean(form.get("website"), 200)) return NextResponse.json({ ok: true }, { status: 201 });

  const name = clean(form.get("name"), 80);
  const description = clean(form.get("description"), 1000);
  const organizationType = clean(form.get("organizationType"), 60);
  const organizationName = clean(form.get("organizationName"), 120);
  const city = clean(form.get("city"), 80);
  const country = clean(form.get("country"), 80);
  const projectId = clean(form.get("projectId"), 40);
  const goal = Number(clean(form.get("goal"), 12));
  const targetDate = clean(form.get("targetDate"), 10);
  const why = clean(form.get("why"), 1000);
  const organizerName = clean(form.get("organizerName"), 100);
  const organizerEmail = clean(form.get("organizerEmail"), 200).toLowerCase();

  const problems: string[] = [];
  if (name.length < 2) problems.push("Enter a Team name.");
  if (description.length < 10) problems.push("Add a short Team description.");
  if (organizationType && !(ORGANIZATION_TYPES as readonly string[]).includes(organizationType)) problems.push("Choose an organization type from the list.");
  if (!city || !country) problems.push("Enter your city and country.");
  if (!/^rec[a-zA-Z0-9]+$/.test(projectId)) problems.push("Choose a project.");
  if (!Number.isFinite(goal) || goal < 10 || goal > 100_000) problems.push("Set a goal between $10 and $100,000.");
  if (targetDate && (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) || new Date(targetDate) < new Date(new Date().toDateString()))) problems.push("Choose a target date in the future.");
  if (organizerName.length < 2) problems.push("Enter the organizer's name.");
  if (!EMAIL_RE.test(organizerEmail)) problems.push("Enter a valid email address.");

  let logo: { contentType: string; base64: string; filename: string } | null = null;
  const file = form.get("logo");
  if (file instanceof File && file.size > 0) {
    if (!LOGO_TYPES.includes(file.type)) problems.push("The logo must be a PNG, JPG, WebP or GIF image.");
    else if (file.size > LOGO_MAX_BYTES) problems.push("The logo must be 3 MB or smaller.");
    else logo = { contentType: file.type, base64: Buffer.from(await file.arrayBuffer()).toString("base64"), filename: file.name.slice(0, 100) || "logo" };
  }
  if (problems.length) return NextResponse.json({ error: problems[0], problems }, { status: 400 });

  try {
    if (!(await isOpenProject(projectId))) return NextResponse.json({ error: "That project isn't open for Teams. Choose another project." }, { status: 400 });
    await createTeam({
      name,
      description,
      organizationType,
      organizationName,
      city,
      country,
      projectId,
      goal: Math.round(goal),
      targetDate: targetDate || null,
      why,
      organizerName,
      organizerEmail,
      logo,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[teams/new]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We couldn't save your Team. Please try again." }, { status: 500 });
  }
}
