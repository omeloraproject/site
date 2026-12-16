import { IMPACT } from "@/lib/impact";
import "./impact-strip.css";

export function ImpactStrip() {
  return <dl className="om-impact">{IMPACT.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>;
}
