import Link from "next/link";
import { buttonClasses, typography } from "@omelora/sunrise";
import "./not-found.css";

export default function NotFound() {
  return (
    <main className="nf">
      <p className="nf-code">404</p>
      <h1 className={typography.pageTitle} data-align="center">We couldn’t find that page</h1>
      <p className="nf-lead">The link may be old, or the page may have moved.</p>
      <div className="nf-actions">
        <Link href="/" className={buttonClasses({ variant: "primary", size: "lg" })}>Go to the homepage</Link>
        <Link href="/projects" className={buttonClasses({ variant: "outline", size: "lg" })}>See projects</Link>
      </div>
    </main>
  );
}
