"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuCheck as Check, LuLoaderCircle as Loader2, LuMinus as Minus, LuPlus as Plus } from "react-icons/lu";
import type { ProjectItem, Supporter } from "@/lib/projects";
import { donorInitials, formatRelativeTime, formatUsd } from "@/lib/format";
import { avatarColor } from "@/lib/avatar";
import { ShareButton } from "./ShareButton";

type Props = {
  projectId: string;
  projectSlug: string;
  items: ProjectItem[];
  volunteerSlug: string | null;
  /** Team Projects id when the donor came through a Team link. */
  teamProjectId: string | null;
  /** "Columbia UNICEF" or a volunteer's first name, shown once by the donate action. */
  supportingName: string | null;
  /** What a gift here funds, when the project has a designation note. */
  designation: string | null;
  itemsFunded: number;
  itemsNeeded: number;
  amountRaised: number;
  /** Total cost of the items still needed. 0 when nothing is priced. */
  goal: number;
  completed: boolean;
  supporterCount: number;
  supporters: Supporter[];
};

function ItemRow({ item, inCart, locked, onChange }: { item: ProjectItem; inCart: number; locked: boolean; onChange: (delta: number) => void }) {
  const done = item.remaining === 0;
  return (
    <li className="pp-item">
      <div className="pp-item-img">
        {item.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" loading="lazy" />
        )}
      </div>
      <div className="pp-item-body">
        <p className="pp-item-name">{item.name}</p>
        <p className="pp-item-meta">
          {formatUsd(item.price)} each · {item.funded} of {item.quantityNeeded} funded
        </p>
      </div>
      <div className="pp-item-action">
        {done ? (
          <span className="pp-funded"><Check aria-hidden /> Funded</span>
        ) : locked ? null : inCart === 0 ? (
          <button type="button" className="pp-add" onClick={() => onChange(1)} aria-label={`Add ${item.name}`}>
            <Plus aria-hidden /> Add
          </button>
        ) : (
          <div className="pp-stepper">
            <button type="button" onClick={() => onChange(-1)} aria-label={`Remove one ${item.name}`}><Minus aria-hidden /></button>
            <span aria-live="polite">{inCart}</span>
            <button type="button" onClick={() => onChange(1)} disabled={inCart >= item.remaining} aria-label={`Add one ${item.name}`}><Plus aria-hidden /></button>
          </div>
        )}
      </div>
    </li>
  );
}

/** Progress, item selector and checkout for one project, in the page's reading flow. */
export function ProjectDonate(props: Props) {
  const { projectId, projectSlug, items, volunteerSlug, teamProjectId, completed } = props;
  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const lines = useMemo(
    () => items.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({ item, quantity: cart[item.id] })),
    [items, cart]
  );
  const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const percent = completed
    ? 100
    : props.goal > 0
      ? Math.min(100, Math.round((props.amountRaised / props.goal) * 100))
      : props.itemsNeeded > 0
        ? Math.min(100, Math.round((props.itemsFunded / props.itemsNeeded) * 100))
        : 0;

  const change = (item: ProjectItem, delta: number) =>
    setCart((current) => ({ ...current, [item.id]: Math.max(0, Math.min(item.remaining, (current[item.id] ?? 0) + delta)) }));

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/projects/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          email,
          name,
          volunteer: volunteerSlug,
          team: teamProjectId,
          items: lines.map((line) => ({ supplyId: line.item.id, quantity: line.quantity })),
        }),
      });
      const data = (await res.json()) as { orderId?: string; amount?: number; error?: string };
      if (!res.ok || !data.orderId) throw new Error(data.error || "We couldn't start your donation.");
      router.push(`/projects/${projectSlug}/checkout?order=${data.orderId}&amount=${data.amount}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setSaving(false);
    }
  }

  const showProgress = props.goal > 0 || props.amountRaised > 0;

  return (
    <section className="pp-section" aria-labelledby="donate-items">
      <h2 id="donate-items" className="pp-h2 pp-anchor">{completed ? "Project progress" : "Give items"}</h2>

      {showProgress && (
        <div className="pp-progress">
          <p>
            <strong>{formatUsd(props.amountRaised)}</strong> raised{props.goal > 0 && ` of ${formatUsd(props.goal)}`}
          </p>
          <div className="pp-bar" role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="pp-muted">
            {props.itemsNeeded > 0 && `${props.itemsFunded} of ${props.itemsNeeded} items funded · `}
            {props.supporterCount} {props.supporterCount === 1 ? "supporter" : "supporters"}
          </p>
        </div>
      )}

      {completed && <p className="pp-note">This project is complete. <Link href="/projects">See projects that need support →</Link></p>}
      {!completed && props.supportingName && <p className="pp-credit">Supporting {props.supportingName}</p>}
      {!completed && props.designation && <p className="pp-muted">{props.designation}</p>}

      {items.length === 0 ? (
        !completed && <p className="pp-muted">Items for this project are coming soon.</p>
      ) : (
        <ul className="pp-items">
          {items.map((item) => (
            <ItemRow key={item.id} item={item} inCart={cart[item.id] ?? 0} locked={completed} onChange={(d) => change(item, d)} />
          ))}
        </ul>
      )}

      {!completed && lines.length > 0 && (
        <form id="gift-form" onSubmit={checkout} className="pp-checkout">
          <ul className="pp-lines">
            {lines.map(({ item, quantity }) => (
              <li key={item.id}>
                <span>{quantity} × {item.name}</span>
                <span>{formatUsd(item.price * quantity)}</span>
              </li>
            ))}
            <li className="pp-total">
              <span>Total</span>
              <span>{formatUsd(total)}</span>
            </li>
          </ul>
          <div className="pp-fields">
            <label>
              <span>Name (optional)</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <label>
              <span>Email for your receipt</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
          </div>
          <button type="submit" disabled={saving} className="pp-btn is-primary">
            {saving && <Loader2 className="pp-spin" aria-hidden />}
            {saving ? "Starting checkout…" : `Donate ${formatUsd(total)}`}
          </button>
          {error && <p role="alert" className="pp-error">{error}</p>}
        </form>
      )}

      <div className="pp-share"><ShareButton unstyled className="pp-btn is-secondary" /></div>

      {props.supporters.length > 0 && (
        <div className="pp-supporters">
          <h3 className="pp-h3">Recent supporters</h3>
          <ul>
            {props.supporters.map((s) => (
              <li key={s.id}>
                <span className={`pp-avatar ${avatarColor(s.id)}`} aria-hidden>{donorInitials(s.name)}</span>
                <span>
                  <strong>{s.name}</strong> · {formatUsd(s.amount)} · {s.summary} · <span className="pp-muted">{formatRelativeTime(s.date)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Phones: keep the total and Donate in reach once items are picked. */}
      {!completed && count > 0 && (
        <div className="pp-mobilebar">
          <button type="button" className="pp-btn is-primary" onClick={() => document.getElementById("gift-form")?.scrollIntoView({ behavior: "smooth", block: "center" })}>
            Donate {formatUsd(total)} · {count} {count === 1 ? "item" : "items"}
          </button>
        </div>
      )}
    </section>
  );
}
