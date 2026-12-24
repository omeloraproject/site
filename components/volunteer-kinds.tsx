import { Badge, Row, Rows } from "@omelora/sunrise";
import type { Activity } from "@/lib/activities";
import { KINDS, openIn } from "@/lib/volunteering";

/** What volunteers do, with how many activities of each kind are open. Pass null when the activities didn't load. */
export function VolunteerKinds({ open, short = false }: { open: Activity[] | null; short?: boolean }) {
  const kinds = KINDS.map((k) => ({ ...k, count: open ? openIn(k, open) : 0 }));
  return (
    <Rows>
      {(short ? kinds.filter((k) => !k.planned || k.count) : kinds).map((k) => (
        <Row key={k.id} title={k.title} text={k.text}
          side={k.count ? <Badge variant="success">{k.count} open now</Badge> : k.planned ? <Badge>Planned</Badge> : open && !short ? <Badge>None open today</Badge> : undefined} />
      ))}
    </Rows>
  );
}
