import Link from "next/link";
import "./not-found.css";

export default function NotFound() {
  return (
    <main className="nf">
      <p className="nf-code">404</p>
      <h1 className="page-title">We couldn’t find that page</h1>
      <p className="nf-lead">The link may be old, or the page may have moved.</p>
      <div className="nf-actions">
        <Link href="/" className="nf-btn is-primary">Go to the homepage</Link>
        <Link href="/projects" className="nf-btn">See projects</Link>
      </div>
    </main>
  );
}
