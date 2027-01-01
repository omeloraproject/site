import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PublicPageHeader } from "@omelora/sunrise";
import { BRAND } from "@omelora/sunrise/brand";
import { TableOfContents, type TocLink } from "@omelora/sunrise/table-of-contents";
import { BRIDGE_URL } from "@/lib/fundraise";
import { SPONSOR } from "@/lib/sponsor";
import { TRUST } from "@/lib/trust";
import "../story.css";
import "./handbook.css";

export const metadata: Metadata = {
  alternates: { canonical: "/handbook" },
  title: `Handbook | ${BRAND.name}`,
  description: `How ${BRAND.name} works with volunteers, reviews applications, runs fundraisers and reaches out to clubs.`,
};

const SECTIONS: TocLink[] = [
  { id: "roles", label: "Roles" },
  { id: "first-week", label: "Your first week" },
  { id: "volunteering", label: "Volunteering" },
  { id: "applications", label: "Application approvals" },
  { id: "hours", label: "Activities and hours" },
  { id: "certificates", label: "Volunteer certificates" },
  { id: "outreach", label: "Outreach" },
  { id: "fundraising", label: "Fundraising" },
  { id: "money", label: "Money" },
  { id: "projects", label: "Projects and partners" },
  { id: "posts", label: "Social media posts" },
  { id: "records", label: "How records are kept" },
  { id: "safety", label: "Safety and privacy" },
  { id: "schedule", label: "Schedule" },
  { id: "help", label: "When something goes wrong" },
];

/** The first column names each row, so it's a heading for people using a screen reader too. */
function Table({ heads, rows }: { heads: string[]; rows: ReactNode[][] }) {
  return (
    <div className="hb-table"><table>
      <thead><tr>{heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([first, ...rest], i) => <tr key={i}><th scope="row">{first}</th>{rest.map((cell, n) => <td key={n}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

export default function HandbookPage() {
  const bridge = <a href={`${BRIDGE_URL}/dashboard`}>Bridge</a>, mail = <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>;
  return (
    <main className="st">
      <PublicPageHeader title="Handbook" description="How we work with volunteers, review applications, run fundraisers and support student clubs." />
      <div className="hb">
        <TableOfContents className="hb-outline" links={SECTIONS} variant="sidebar" offset={140} />
        <div className="st-doc">
          <TableOfContents links={SECTIONS} variant="mobile" offset={140} />

          <section id="roles">
            <h2>Roles</h2>
            <p>Most of our work happens in {bridge}, where each person sees the pages their role needs. Everyone signs in with a six-digit code sent to their email address.</p>
            <Table heads={["Role", "Responsibilities"]} rows={[
              ["Executive Director", "Oversees every area, assigns applications, runs fundraisers and approves expenses."],
              ["Volunteer Director", "Reviews every new volunteer application within a week of its submission."],
              ["Track Director", "Reviews applications and hours, creates activities and supports volunteers."],
              ["Chapter Director", "Reviews applications and hours, and supports volunteers."],
              ["Club leader", "Manages their club's Team Fundraiser and invites other leaders."],
              ["Club advisor", "Approves a high school club's participation and can withdraw that approval at any time."],
              ["Volunteer", "Signs up for activities, submits work and keeps a record of their hours."],
            ]} />
            <p>When a role changes hands, please update that person&apos;s access the same week.</p>
          </section>

          <section id="first-week">
            <h2>Your first week</h2>
            <p>If you&apos;re a new director, these steps will help you settle in. Please ask the Executive Director about anything that isn&apos;t clear.</p>
            <ol>
              <li>Sign in to {bridge} with the email address you applied with, and check that you can see Review Applications and Review Hours.</li>
              <li>Read the sections on application approvals, hours, and safety and privacy.</li>
              <li>Review your first few applications alongside another director, so that your decisions are consistent with ours.</li>
              <li>Add the dates in the schedule below to your own calendar.</li>
            </ol>
          </section>

          <section id="volunteering">
            <h2>Volunteering</h2>
            <p>Volunteers can take part from home, on their own schedule. They don&apos;t need to belong to a club, and they are never required to raise money.</p>
            <ol>
              <li>The volunteer submits an application on <Link href="/volunteer">our volunteer page</Link>.</li>
              <li>A director reviews it, and we email the applicant our decision.</li>
              <li>Once approved, the volunteer signs in to Bridge and chooses from <Link href="/activities">our current activities</Link>.</li>
              <li>They complete the work and submit it with any proof the activity asks for.</li>
              <li>A director reviews the submission, and approved hours are added to their record.</li>
              <li>They can print a certificate of their hours whenever they need one, or ask us for <a href="#certificates">a signed certificate</a>.</li>
            </ol>
            <p>Some activities, such as translating lessons, are run by a partner organization. The partner selects and trains its own volunteers, so signing up doesn&apos;t guarantee a place. Volunteers keep their progress current in Bridge and submit their hours with a certificate or other evidence.</p>
            <h3>Keeping their own records current</h3>
            <ul>
              <li>Selecting an activity on our website opens it in Bridge, where the volunteer confirms their spot or returns to work they&apos;ve already started.</li>
              <li>If completed hours are missing from their record, they can report them through the Missing hours page. A director reviews the request before any hours are added.</li>
              <li>Volunteers can update their Discord username, birthday, gender, state and country in My Profile. To correct a name or email address, they should email us.</li>
            </ul>
          </section>

          <section id="applications">
            <h2>Application approvals</h2>
            <p>New volunteer applications are assigned to our Volunteer Director, who receives an email on any day new ones arrive. Please review each application within one week of its submission.</p>
            <p>The Executive Director can see every application, review any of them and assign one to a different director.</p>
            <h3>Reviewing an application</h3>
            <ol>
              <li>Read the interest statement and any comments, and check that the applicant&apos;s details are complete and consistent.</li>
              <li>Approve or reject the application. Approvals include a rating, and rejections include a reason.</li>
              <li>If the applicant asked a question, write a reply, which we&apos;ll include with the decision.</li>
            </ol>
            <h3>Choosing a decision</h3>
            <Table heads={["Decision", "When to use it"]} rows={[
              ["Approve", "The application is complete and the applicant has explained why they'd like to take part. Previous experience isn't required."],
              ["Approve, needs follow-up", "The applicant is a good fit, but something needs a conversation first, such as their availability."],
              ["Reject", "The applicant doesn't meet the age requirement, or the application is incomplete, inconsistent or too brief to consider."],
            ]} />
            <p>Approving an application creates the volunteer&apos;s account and sends their welcome email. The approval stands even if the email can&apos;t be delivered, so if a new volunteer says they never heard from us, please let the Executive Director know and we&apos;ll contact them directly.</p>
          </section>

          <section id="hours">
            <h2>Activities and hours</h2>
            <Table heads={["Activity", "Hours", "Proof"]} rows={[
              ["Letters", "3 letters = 1 hour, submitted in groups of 3", "The letters, typed in Bridge"],
              ["Care kits and school kits", "3 kits = 1 hour, with a minimum of 30 kits", "Photos of the kits, with tracking or proof of delivery"],
              ["Book collection", "5 books = 1 hour, with a minimum of 10 books", "Photos of the books"],
              ["Center wish", "Set for each activity", "Photos of the item, with proof of delivery"],
              ["Service day", "Hours worked", "Confirmation from the center and a brief description"],
              ["Partner activity", "Hours worked", "A certificate or other evidence from the partner"],
            ]} />
            <p>If the work took longer than these estimates, volunteers may request additional hours with supporting evidence.</p>
            <h3>Reviewing hours</h3>
            <ol>
              <li>Open the request in Review Hours and look through the proof.</li>
              <li>Read every letter in full. Reject any that includes an address, phone number or social media account, and explain why.</li>
              <li>Approve the request, adjusting the number of hours if needed, or reject it with a reason.</li>
            </ol>
            <h3>Creating an activity</h3>
            <ol>
              <li>An Executive or Track Director opens Create Activity and links it to a project or partner, if it has one.</li>
              <li>Add the instructions, number of spots, hours and deadline.</li>
              <li>A director approves it in Review Activities, and it will appear on our website within a few minutes.</li>
              <li>Close it once it&apos;s full or the deadline has passed.</li>
            </ol>
          </section>

          <section id="certificates">
            <h2>Volunteer certificates</h2>
            <p>Volunteers often need proof of their service for a school, scholarship or job application. We offer two kinds of certificate, and both include only the hours we&apos;ve approved.</p>
            <Table heads={["Certificate", "When it's useful", "How to get it"]} rows={[
              ["Hours certificate", "A school or club needs a record of each activity", "The volunteer opens Hours in Bridge and selects Print Hours Certificate."],
              ["Signed certificate", "An application asks for a signature or an official document", "The volunteer emails us, and the Executive Director signs and sends it."],
            ]} />
            <h3>Requesting a signed certificate</h3>
            <p>Copy this message, add the volunteer&apos;s details and send it to the Executive Director. The email address should be the one they use for Bridge.</p>
            <div className="hb-message">Please make a signed certificate for [full name], [email address], and send it to them.</div>
            <h3>Preparing and sending it</h3>
            <ol>
              <li>Review any hours the volunteer has waiting, so that their total is complete.</li>
              <li>Make the certificate from their approved hours. It shows their name, total hours, dates and type of work, along with the Executive Director&apos;s signature and the date it was issued.</li>
              <li>Check the spelling of their name, and compare the total and dates with their record in Bridge.</li>
              <li>Email it as a PDF. If the volunteer wrote to us, reply to their message. Otherwise, use the email address on their Bridge account.</li>
            </ol>
            <div className="hb-message">Hi [name],<br /><br />Your volunteer certificate is attached. It includes your total hours, dates, type of work, and my signature. It doesn&apos;t expire, so you can use it for school, scholarship and job applications whenever you need it.<br /><br />If anyone needs to verify it, they can email me at [email address].<br /><br />Thank you for all your help!</div>
            <p>If a volunteer believes some of their hours are missing, ask them to report those through the Missing hours page before we make the certificate. They&apos;re welcome to request an updated one as they complete more work.</p>
            <p>The signature may only be used on certificates the Executive Director has approved. It&apos;s stored privately with the finished certificates, and neither should be shared publicly.</p>
          </section>

          <section id="outreach">
            <h2>Outreach</h2>
            <p>We usually reach high school clubs through a liaison, a student leader such as a lieutenant governor who supports several clubs. College clubs can be contacted directly through their president. Please use only the contact details that a club or its district publishes.</p>
            <ol>
              <li>Open Fundraising in Bridge and choose Invite. Each liaison is listed with their clubs, a prepared message and a registration link for every club.</li>
              <li>Read the message, add a personal line and send it from your own email or messages.</li>
              <li>Mark the links as sent, so that everyone knows the liaison has been contacted.</li>
              <li>When a club&apos;s first leader registers through its link, the club is approved right away. Registrations without a link, or for a club that already has a leader, appear under To do, where we check that they aren&apos;t already on our list before approving them.</li>
              <li>Mark each liaison&apos;s links as sent. If any of their clubs haven&apos;t joined a week later, To do shows a reminder, and Invite has a follow-up message ready to copy.</li>
              <li>Registered clubs are invited to the group chat for their fundraiser. Joining is optional, and all important information is also sent by email.</li>
            </ol>
            <h3>Following up</h3>
            <Table heads={["Where they are", "When to follow up", "What to do"]} rows={[
              ["The liaison hasn't replied", "After 1 week", "Send a brief reminder. After a second attempt, contact their clubs directly."],
              ["The club has its link but hasn't registered", "After 1 week", "Ask the liaison whether the club received it, or write to the club."],
              ["The club is waiting for approval from its advisor or school", "After 3 days", "Offer to answer the advisor's questions, and share our page for advisors."],
              ["The club hasn't sold any tickets", "After 5 days", "Remind its leaders about their posters and captions, and suggest posting in their own group chat."],
            ]} />
            <p>The Clubs page in Bridge shows which clubs need follow-up and includes a message to copy. After you contact a club, select &ldquo;Mark as contacted&rdquo; so that no one writes to them twice.</p>
            <div className="hb-message">Hi [name], I wanted to follow up on our next fundraiser. Would you be able to share the registration links with your clubs, or is there someone else I should contact? I&apos;m happy to answer any questions.</div>

            <h3>Inviting a club directly</h3>
            <ol>
              <li>Open Invite and select Create a pre-approved link.</li>
              <li>Choose the club if it&apos;s already on our list, or enter its name, then choose the project or fundraiser it&apos;s joining.</li>
              <li>Copy the prepared message, send it to the club, and mark the link as sent.</li>
            </ol>

            <h3>Approving a registration</h3>
            <p>Each registration under To do shows the club, its school and the person who registered. Match it to a club we already have whenever possible, so that its history stays together, or add it as a new club. We email the leader our decision, and a note can be included when a registration is declined.</p>

            <h3>Club leaders</h3>
            <ul>
              <li>A club can have up to five leaders. A current leader invites others from the Leaders page, and each invitation works for 14 days and only for the email address it was sent to.</li>
              <li>A leader who is stepping down can transfer their role in the same invitation. Their access ends once the new leader accepts.</li>
              <li>Leaders can remove one another, but every club keeps at least one. If a club has lost contact with all of its leaders, our team can invite a new one.</li>
            </ul>

            <h3>Group chats</h3>
            <p>Add each group chat under Chats with its name and invite link, then choose the fundraisers it belongs to. Clubs that join those fundraisers receive the link by email and in Bridge.</p>

            <h3>Reminder emails</h3>
            <p>Bridge can send clubs a reminder about their next step, such as completing their page, adding an advisor or sharing their link. Automatic reminders are sent only while the Executive Director has them turned on.</p>
            <ul>
              <li>A club&apos;s leaders receive no more than one reminder a day. Ordinary reminders are at least two days apart, and only time-sensitive ones are sent sooner.</li>
              <li>An advisor is reminded only while their approval is needed.</li>
              <li>Reminders stop when a club turns them off, when its advisor withdraws approval, or once it has completed a fundraiser and has nothing else in progress.</li>
              <li>Our team receives a daily summary of the clubs that are waiting for approval or need help.</li>
            </ul>
            <p>You can also send a reminder yourself from the Clubs page, up to once a day for each club.</p>
          </section>

          <section id="fundraising">
            <h2>Fundraising</h2>
            <p>We organize shared fundraisers, such as an ice skating event, and clubs take part together. Each club&apos;s share is called a Team Fundraiser. We book the venue and create the ticket pages, and each club sells tickets to its members, friends and family.</p>
            <p>Each fundraiser sets a ticket goal for its clubs, such as 20 tickets each. A Team Fundraiser counts once the club reaches that goal.</p>
            <h3>Planning a fundraiser</h3>
            <Table heads={["When", "What to do"]} rows={[
              ["Before inviting clubs", "Confirm the date, price, capacity and deposit with the venue. Create the fundraiser in Bridge and open registration."],
              ["The first week of the month before", "Send invitations to liaisons and clubs. Message clubs we've worked with individually, and add each one to the group chat once it says yes."],
              ["11 days before", "Registration closes. If clubs are still needed, invite more before this date."],
              ["1 week before", "Every high school club should have submitted its advisor's details. Follow up with any that haven't."],
              ["Before the deposit is due", "Compare ticket sales with the venue's minimum, and confirm or cancel the fundraiser."],
              ["The day before", "Check that every guest has a signed waiver, and confirm who is staffing the entrance."],
              ["On the day", "Check guests in from the guest list in Bridge."],
              ["Within 1 week after", "Close the fundraiser, thank each club and share how much it raised."],
            ]} />
            <h3>How a club takes part</h3>
            <ol>
              <li>The club joins the fundraiser, and Bridge prepares its page using the details we&apos;ve already approved.</li>
              <li>Its leaders add their advisor, or a group lead if they aren&apos;t a high school club.</li>
              <li>We email the advisor to request approval. When they approve the club&apos;s page, it opens for ticket sales. Other clubs confirm their school&apos;s approval and then publish the page themselves.</li>
              <li>The club shares its link, posters and captions, and its leaders can follow ticket sales in Bridge.</li>
              <li>After the fundraiser, we close every club&apos;s page together and share the results.</li>
            </ol>

            <h3>What each club needs</h3>
            <ul>
              <li>High school clubs need an advisor, who approves the club before its page opens. College clubs confirm that their school permits online payments.</li>
              <li>Every group needs a designated adult or group lead for the day.</li>
              <li>Guests under 18 need a waiver signed by a parent or guardian.</li>
            </ul>
            <h3>Advisor approval</h3>
            <Table heads={["What happens", "What it changes"]} rows={[
              ["The advisor approves", "The club's page can open. Approving the club also records that the school permits online payments."],
              ["The advisor withdraws approval", "Every open page and its payments are paused, and the club's leaders and our team are notified. If the advisor approves the club again, its pages reopen."],
              ["The club names a different advisor", "The new advisor must give their own approval. Once a shared fundraiser's page is open, only our team can change the advisor."],
              ["The club edits its own fundraiser", "The advisor's approval of that fundraiser is cleared, and they review the new version."],
            ]} />
            <p>An advisor can choose to approve every fundraiser or only the club. Once an advisor asks to review each one, the club can&apos;t turn that off.</p>

            <h3>Changing a shared fundraiser</h3>
            <p>Once a club has joined, the name, description, date, price and ticket numbers are locked, because schools have approved them and tickets may already be on sale. The time, location, venue cost and deadlines can still be updated. If the time or location changes, Bridge emails every club&apos;s leaders and advisor.</p>

            <h3>Managing the guest list</h3>
            <ul>
              <li>Guests appear once their ticket has been paid for. Anyone who completed the form without paying is listed separately.</li>
              <li>If a ticket was purchased without a guest&apos;s name, add the name before the day of the fundraiser.</li>
              <li>Mark each waiver once it&apos;s signed, and check guests in as they arrive.</li>
              <li>If the adult accompanying a group changes, the club updates their name and phone number, and we notify its advisor.</li>
            </ul>

            <h3>Closing or cancelling</h3>
            <p>Closing a shared fundraiser closes every club&apos;s page at once. If it&apos;s cancelled, Bridge also emails the clubs&apos; leaders and lists everyone who still needs a refund. Each person is removed from that list once their refund has been issued in Givebutter.</p>

            <h3>Fundraisers run by a single club</h3>
            <p>A club may also run its own fundraiser, such as flower grams or a bake sale by preorder. It counts toward the project&apos;s goal once at least five people have paid and the page is closed.</p>
            <ol>
              <li>The club chooses an idea and a date, completes its page and submits it for review.</li>
              <li>We approve it or request a change, with a note that explains what to update. The club can then make the change and resubmit.</li>
              <li>A high school club&apos;s advisor approves it as well. Once every approval is in place, the club publishes its page.</li>
              <li>For orders, the club purchases what its order list shows and marks each item as fulfilled when it&apos;s handed out.</li>
              <li>The club closes the page, which stops new payments.</li>
            </ol>
            <p>Before approving a page, we check that:</p>
            <ul>
              <li>every payment is made online, with no mention of cash, checks or personal accounts</li>
              <li>the prices cover any expenses we&apos;ve approved</li>
              <li>the date and location are confirmed and the school has given permission</li>
              <li>the club has permission to use its photo, including from everyone pictured</li>
              <li>a movie screening has a venue quote or a public screening license</li>
            </ul>
            <p>The ideas that clubs can choose from are managed under Fundraiser ideas, where each one can be turned on or off, limited to certain projects or school types, or given a note. Changes don&apos;t affect fundraisers that are already in progress.</p>
          </section>

          <section id="money">
            <h2>Money</h2>
            <p>{BRAND.name} is fiscally sponsored by {SPONSOR.name}, a registered 501(c)(3) nonprofit organization. Students never handle funds.{TRUST.publicLedgerUrl ? <> Our income and spending are available on <a href={TRUST.publicLedgerUrl}>our public ledger</a>.</> : null}</p>
            <ul>
              <li>All payments are made online through Givebutter, including payments made with its Venmo option. We don&apos;t accept cash, checks or payments to a personal account.</li>
              <li>Givebutter charges a payment processing fee of 2.9% plus 30 cents, and {SPONSOR.name} retains 7% of the funds we raise. The proceeds that remain after event costs go to the project.</li>
              <li>Expenses must be approved before anything is booked. We pay the venue or vendor directly, so clubs are never asked to cover a cost.</li>
              <li>Refunds are issued in Givebutter by our team. If a fundraiser is cancelled, everyone who paid is refunded in full.</li>
              <li>Keep the receipt for every purchase.</li>
            </ul>
            <h3>Expense requests</h3>
            <ol>
              <li>The club describes the expense and its amount on its fundraiser&apos;s page.</li>
              <li>The request appears under To do, where we approve or decline it, and the person who asked is notified by email.</li>
              <li>We pay the venue or vendor directly, then select Mark as paid. Bridge records the payment but doesn&apos;t send any money.</li>
            </ol>
            <h3>Tracking proceeds</h3>
            <ul>
              <li>Results shows what has been collected, what remains after fees and event costs, and what has been deposited. Select Check for new payouts to update the deposits from Givebutter.</li>
              <li>If a club reported more than we&apos;ve received, the difference is listed under Proceeds not yet received. Contact the club to confirm when it was sent and the name on the payment.</li>
            </ul>
          </section>

          <section id="projects">
            <h2>Projects and partners</h2>
            <p>Each project meets a specific need identified by a learning center. We purchase the items ourselves rather than sending cash, and we buy near the center whenever possible to reduce shipping costs.</p>
            <ol>
              <li>The learning center tells us what its students need.</li>
              <li>We agree on the items, quantities, cost, delivery and dates.</li>
              <li>The center gives permission to use its name and photos, and the project is added to <Link href="/projects">our website</Link>.</li>
              <li>Clubs raise the funds and volunteers contribute their time.</li>
              <li>We purchase the items and arrange delivery, and the center confirms what arrived.</li>
              <li>We publish the results and thank everyone who took part.</li>
            </ol>
            <h3>Following a project&apos;s progress</h3>
            <p>Each open project has a card on Home that compares its clubs and funds with the plan for that day. Green means it has reached at least 90% of the plan, orange means at least 60%, and red means it has fallen below that.</p>
            <h3>Closing out a project</h3>
            <ol>
              <li>Open the project on the Clubs page to see which clubs haven&apos;t shared their results or sent their proceeds.</li>
              <li>Contact each one using the prepared message, then record the date, the amount raised and your next step.</li>
              <li>Confirm each club&apos;s proceeds once they arrive. A club that hasn&apos;t settled two weeks after its fundraiser is marked as late.</li>
              <li>When every club has settled, change the project to Completed in Airtable.</li>
            </ol>
            <h3>Working with partners</h3>
            <p>Before a partnership begins, we agree in writing on each organization&apos;s responsibilities, including who trains and supervises volunteers. We don&apos;t name an organization publicly or use its logo until it has given permission.</p>
          </section>

          <section id="posts">
            <h2>Social media posts</h2>
            <p>Each kind of post has its own page with what to write, how it should look and what to check before it&apos;s shared. You&apos;ll also find our colors, fonts and accounts there.</p>
            <p><Link href="/handbook/posts">See our post types</Link></p>
          </section>

          <section id="records">
            <h2>How records are kept</h2>
            <p>Our shared records live in Airtable, and Bridge updates them as each piece of work moves forward, so most of these steps happen without anyone opening the database. The names in bold are the tables where each record is kept.</p>

            <h3>From application to volunteer</h3>
            <ol>
              <li>Each new application is saved in <strong>Applications</strong> as Submitted. Volunteer applications are assigned to the Volunteer Director once a day.</li>
              <li>The director&apos;s decision changes it to Accepted or Rejected, and saves their name, the date and their notes. A rejected application stays on file, and nothing else is created.</li>
              <li>After an approval, Bridge looks for the applicant&apos;s email address in <strong>People</strong>. It uses the record we already have, or adds a new one if this is their first time with us.</li>
              <li>Bridge adds an entry to <strong>People History</strong> with their role, track, school and start date, linked to both the person and the application.</li>
              <li>That entry makes them an active volunteer, and we send their welcome email.</li>
            </ol>
            <p>Someone who applies again keeps the same record in People and gains another entry in their history, so we can always see every role they&apos;ve held. If an approval is interrupted before the history is saved, Bridge completes it the following day.</p>
            <Table heads={["Status in People", "What it means"]} rows={[
              ["Pending", "They don't have any history yet."],
              ["Active", "At least one of their roles is still open."],
              ["Inactive", "Every role they've held has an end date."],
            ]} />
            <p>This status is calculated from their history and can&apos;t be edited directly.</p>

            <h3>When someone&apos;s role changes</h3>
            <ol>
              <li>Open the person from the Volunteers page in Bridge, where their roles and current sign-ups are listed.</li>
              <li>Select End role beside the role they&apos;ve finished. Bridge saves today as its end date and keeps the entry in their history.</li>
              <li>If they&apos;re beginning another role, add it to <strong>People History</strong> with its start date.</li>
            </ol>
            <p>Director access begins on a role&apos;s start date and ends on its end date. Taking on another volunteer role doesn&apos;t affect it, and a director role without a start date doesn&apos;t give access. Only an Executive Director can end another director&apos;s role, and no one can end their own.</p>

            <h3>From activity to approved hours</h3>
            <ol>
              <li>A new activity is saved in <strong>Activities</strong> as Submitted. It becomes Active once a director approves it, and Closed when it ends.</li>
              <li>Signing up adds a record to <strong>Sign Ups</strong> that links the volunteer to the activity and holds their spot.</li>
              <li>When they submit their work, Bridge adds a request to <strong>Hours</strong> with the hours requested and any photos or certificates. Each letter is also saved in <strong>Submissions</strong> and linked to that request.</li>
              <li>A director approves or rejects the request. The hours awarded, the reviewer, the date and any notes are saved with it, and the hours first requested are kept for reference.</li>
            </ol>
            <p>For partner activities, the sign-up also follows the volunteer&apos;s progress with the partner, from registering to actively volunteering, along with the dates they applied and were accepted.</p>
            <p>To cancel a sign-up, open the volunteer from the Volunteers page in Bridge and select Cancel sign-up, which opens the spot to someone else. A sign-up can&apos;t be cancelled once its hours have been submitted or approved.</p>

            <h3>From registration to approved club</h3>
            <ol>
              <li>Once a club&apos;s leader confirms their email address, the registration is saved in <strong>Recruitments</strong> as Pending review. Links we send to liaisons and clubs are kept there too, with the date each was sent.</li>
              <li>Approval adds the club to <strong>Teams</strong> if it&apos;s new, and the leader to <strong>Captains</strong>.</li>
              <li><strong>Captains History</strong> records when that person began leading the club, and <strong>Teams History</strong> records that the club joined the project.</li>
              <li>The registration changes to Approved. If we decline it, it changes to Rejected and no club or leader is added.</li>
            </ol>
            <p>When a leader is removed, their entry receives an end date and stays in the club&apos;s history.</p>

            <h3>From fundraiser to results</h3>
            <ol>
              <li>A club&apos;s draft, its review and its advisor&apos;s approval are kept in Bridge.</li>
              <li>When the page is published, Bridge creates its Givebutter page and a record in <strong>Team Fundraisers</strong>, linked to the club and the project.</li>
              <li>Every payment made through Givebutter is saved in <strong>Donations</strong> with its amount, date and transaction ID, and linked to the club and project it supports.</li>
              <li>A partial refund lowers the amount of the donation, and a full refund marks it as refunded.</li>
              <li>Bridge adds each club&apos;s attendance and totals to its Team Fundraiser. Clubs share their photos and feedback through a short form, which they receive the day after the event.</li>
            </ol>
            <p>Event dates, kickoff calls, and requests for help or to cancel are saved in Teams History. Cancelling a fundraiser doesn&apos;t remove any payments from our records.</p>

            <h3>Finding and completing missing information</h3>
            <p>Bridge checks our records every day. Anything incomplete appears under Records to complete on the Home page for Executive Directors and Track Directors, with a link to the record in Airtable.</p>
            <Table heads={["What Bridge finds", "How to complete it"]} rows={[
              ["An accepted applicant who wasn't added to the volunteer list", "Bridge tries again each day. If they stay on the list, check that the application has an email address and a review date."],
              ["A role that isn't linked to a person", "Find the person in People and link them to the entry."],
              ["Approved hours without an amount", "Confirm the number with the volunteer or the original request, then enter it."],
            ]} />
            <p>Only add information you can confirm. If it can&apos;t be found, leave the column blank and write a note that begins with &ldquo;Unknown:&rdquo; followed by what you checked, and Bridge will stop listing the record. Use Review Notes for applications and hours, and Notes for roles. Volunteers can read the review notes on their own hours, so write those with them in mind.</p>

            <h3>Updated by hand</h3>
            <p><strong>Projects</strong>, <strong>Partners</strong>, <strong>Partnerships</strong> and <strong>Liaisons</strong> are maintained in Airtable by our team. Group chats are added from Bridge and saved in <strong>Team Chats</strong>.</p>

            <h3>Before you edit Airtable</h3>
            <ul>
              <li>Keep one record for each person. Bridge recognizes people by their email address, so search for it before adding anyone.</li>
              <li>End a role instead of deleting it, so it stays in the person&apos;s history.</li>
              <li>Save each fact in one place. Before adding a column, check whether the information is already kept in a linked record.</li>
              <li>A deleted column stays in Airtable&apos;s trash for seven days, so save a copy of its contents first if they may be needed later.</li>
              <li>Check with the person who maintains Bridge before renaming or removing a table, column or status, since our websites look for them by name.</li>
            </ul>
          </section>

          <section id="safety">
            <h2>Safety and privacy</h2>
            <ul>
              <li>Never message a child privately, ask for their contact details or photograph them.</li>
              <li>Keep addresses, phone numbers and social media accounts out of letters.</li>
              <li>Include a second adult or the club&apos;s advisor when writing to high school students, and in every high school group chat.</li>
              <li>Use guest lists, phone numbers and waivers only for the event they were collected for, and never post them in a group chat.</li>
              <li>Get permission before sharing a photo, including from a parent or guardian for anyone under 18.</li>
              <li>Only share figures we can support with a record.</li>
            </ul>
            <p>If someone may be unsafe, stop the activity and contact the Executive Director and our adult advisor right away. If anyone is in immediate danger, call 911 or your local emergency number first.</p>
          </section>

          <section id="schedule">
            <h2>Schedule</h2>
            <Table heads={["How often", "What to do"]} rows={[
              ["Twice a week", "Review applications, approve new clubs, respond to expense requests and follow up with clubs and liaisons."],
              ["Weekly", "Review hours and letters, close activities that are full or past their deadline, and check for new payouts."],
              ["Monthly", "Compare payouts with the ledger, update project statuses and check in with learning centers."],
              ["When a project ends", "Publish the results, thank clubs and volunteers, and close its activities."],
              ["Every April", "Ask each liaison who will take over next year."],
              ["Every August and January", "Review who has director access, and confirm club leaders and partner permissions."],
            ]} />
          </section>

          <section id="help">
            <h2>When something goes wrong</h2>
            <Table heads={["Problem", "What to do"]} rows={[
              ["Someone didn't receive their sign-in code", "Ask them to check their spam folder and the spelling of their email address. Only the most recent code works."],
              ["Bridge can't find someone's account", "Their application may still be under review, or they may have registered with a different email address."],
              ["A registration link doesn't work", "Open it yourself, since part of it may have been lost when it was copied. Stop sharing it until the problem is fixed."],
              ["A club's leader is leaving", "The current leader can invite the next one from the Leaders page in Bridge."],
              ["A payment isn't showing", "Look for it in Givebutter first. If it's there but not in Bridge, send the payment ID to the person who maintains Bridge."],
              ["A fundraiser is cancelled", "Close it, refund everyone in Givebutter and email the guests."],
              ["An advisor has a concern", "Speak with them before anything continues. They can also withdraw approval, which pauses the club's pages and payments."],
            ]} />
            <p>For anything else, email us at {mail}. Advisors, parents and schools can also read <Link href="/advisors">our page for advisors and parents</Link>.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
