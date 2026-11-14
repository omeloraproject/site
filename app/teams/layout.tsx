import "../projects/projects.css";

/** Team pages share the project pages' Bridge styles. */
export default function TeamsLayout({ children }: { children: React.ReactNode }) {
  return <div className="projects-root bg-background">{children}</div>;
}
