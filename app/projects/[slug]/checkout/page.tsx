import { notFound } from "next/navigation";
import Link from "next/link";
import { LuArrowLeft as ArrowLeft } from "react-icons/lu";
import { getRecord } from "@/lib/airtable";
import { parseItemLines } from "@/lib/projectCart";
import { getProjectBySlug } from "@/lib/projects";
import { formatUsd } from "@/lib/format";
import { ProjectCheckout } from "@/components/projects/ProjectCheckout";
import { typography } from "@/styles/typography";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ order?: string }> };

/**
 * Givebutter fills its amount from this page's ?amount= setting, so the
 * project page sends donors here with ?order=<id>&amount=<total>.
 */
export default async function CheckoutPage({ params, searchParams }: Props) {
  const [{ slug }, { order }] = await Promise.all([params, searchParams]);
  const project = await getProjectBySlug(slug);
  if (!project || !order || !/^rec[a-zA-Z0-9]+$/.test(order)) notFound();

  const donation = await getRecord<{ Items?: string; Value?: number; Status?: string; "Linked Project"?: string[]; "Linked Team Project"?: string[] }>("Donations", order);
  if (!donation || !(donation.fields["Linked Project"] ?? []).includes(project.id)) notFound();

  const names = new Map(project.items.map((item) => [item.id, item]));
  const lines = [...parseItemLines(donation.fields.Items)].map(([id, quantity]) => ({ id, quantity, item: names.get(id) }));
  const total = donation.fields.Value ?? 0;
  const done = donation.fields.Status === "Verified";
  // Team credit is already saved on the order; the link only keeps the Team banner on the way back.
  const teamProjectId = donation.fields["Linked Team Project"]?.[0];
  const projectHref = `/projects/${project.slug}${teamProjectId ? `?team=${teamProjectId}` : ""}`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
        <Link href={projectHref} className={`inline-flex h-10 items-center gap-1.5 rounded-md px-3.5 ${typography.button} ${typography.buttonSecondary}`}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to the project
        </Link>
        <section className="mt-4 rounded-xl border-2 border-border bg-background p-4 sm:p-5">
          <p className={`${typography.status} uppercase text-muted-foreground`}>Your gift to</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground">{project.name}</h1>
          <ul className="mt-5 divide-y divide-border rounded-lg border border-border">
            {lines.map(({ id, quantity, item }) => (
              <li key={id} className="flex items-center justify-between gap-3 p-3">
                <span className={`${typography.bodySmall} text-foreground`}>{quantity} × {item?.name ?? "Item"}</span>
                <span className={`${typography.bodySmall} font-medium text-foreground`}>{item ? formatUsd(item.price * quantity) : ""}</span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 p-3">
              <span className={`${typography.label} text-foreground`}>Total</span>
              <span className="text-base font-semibold text-foreground">{formatUsd(total)}</span>
            </li>
          </ul>
          {done ? (
            <p className={`${typography.body} mt-5 text-foreground`}>This gift is already confirmed. Thank you!</p>
          ) : (
            <ProjectCheckout total={total} projectSlug={project.slug} />
          )}
        </section>
      </main>
    </div>
  );
}
