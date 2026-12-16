import "./projects.css";

/** Project pages, inside the omelora.org navbar and footer. */
export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="projects-root bg-background">
      {children}
    </div>
  );
}
