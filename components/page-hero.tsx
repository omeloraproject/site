/** Page header for the About, Programs, Team and Donate pages. Uses the homepage hero headline style. */
export function PageHero({ title }: { title: string; lead?: string }) {
  return (
    <section className="sp-hero">
      <div className="sp-wrap">
        <h1 className="sp-hero-title">{title}</h1>
      </div>
    </section>
  );
}
