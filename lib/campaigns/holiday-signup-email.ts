import { HOLIDAY_CHALLENGE_2026 as C } from "@/lib/campaigns/holiday-service-challenge-2026";

const SITE = "https://www.omelora.org";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The thank-you email a club leader gets after registering for the Holiday Service Challenge. */
export function holidaySignupEmail(clubName: string) {
  const pageUrl = `${SITE}${C.path}`;
  const subject = `Thanks for registering ${clubName} for the ${C.name}`;

  const text = [
    "Hi,",
    "",
    `Thank you for registering ${clubName} for the ${C.name}! Clubs are raising money for three projects in Nigeria and Uganda from ${C.datesLabel}.`,
    "",
    "Next steps:",
    "",
    `1. If you haven't yet, please schedule a short meeting with me by ${C.meetingDeadlineLabel}. Use your club name as the meeting title: ${C.meetingUrl}`,
    C.givebutterUrl ? `2. Create your club's fundraiser: on ${C.givebutterUrl}, choose Fundraise and use your club name.` : "2. Create your club's fundraiser on the challenge's Givebutter page.",
    `3. Rally your community, and turn in any money raised offline by ${C.offlineDeadlineLabel}.`,
    "",
    `Challenge details: ${pageUrl}`,
    "",
    `Questions? Reply to this email, or reach me at ${C.organizer.email} or ${C.organizer.handle}.`,
    "",
    "Thank you,",
    C.organizer.name,
    "Omelora",
  ].join("\n");

  const a = (href: string, label: string) => `<a href="${esc(href)}">${esc(label)}</a>`;
  const html = `<div style="font-family: -apple-system, Segoe UI, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.55; color: #111; max-width: 560px">
<p>Hi,</p>
<p>Thank you for registering <strong>${esc(clubName)}</strong> for the ${esc(C.name)}! Clubs are raising money for three projects in Nigeria and Uganda from ${esc(C.datesLabel)}.</p>
<p><strong>Next steps</strong></p>
<ol>
<li>If you haven't yet, please ${a(C.meetingUrl, "schedule a short meeting with me")} by <strong>${esc(C.meetingDeadlineLabel)}</strong>. Use your club name as the meeting title.</li>
<li>Create your club's fundraiser: on ${C.givebutterUrl ? a(C.givebutterUrl, "the challenge's Givebutter page") : "the challenge's Givebutter page"}, choose Fundraise and use your club name.</li>
<li>Rally your community, and turn in any money raised offline by ${esc(C.offlineDeadlineLabel)}.</li>
</ol>
<p>${a(pageUrl, "See the challenge details")}</p>
<p>Questions? Reply to this email, or reach me at ${a(`mailto:${C.organizer.email}`, C.organizer.email)} or ${esc(C.organizer.handle)}.</p>
<p>Thank you,<br>${esc(C.organizer.name)}<br>Omelora</p>
</div>`;

  return { subject, text, html };
}
