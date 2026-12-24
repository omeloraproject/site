"use client";

export function PrintPage() {
  return <button type="button" className="st-print" onClick={() => window.print()}>Print it</button>;
}
