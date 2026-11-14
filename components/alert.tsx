import Link from "next/link";
import { SITE } from "@/lib/data";

export default function Alert() {
  const alert = SITE.alert;
  if (!alert?.enabled || !alert.text) return null;

  const content = <span className="alertText">{alert.text}</span>;

  return (
    <div className="alertStrip" role="status" aria-live="polite">
      <div className="alertInner">
        {alert.href ? (
          <Link className="alertLink" href={alert.href}>
            {content}
          </Link>
        ) : (
          content
        )}
      </div>
    </div>
  );
}

