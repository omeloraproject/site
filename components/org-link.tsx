import Link from "next/link";
import { OrgLink as SunriseOrgLink, type Org } from "@omelora/sunrise/org-link";

/** A team, school or partner center: icon and linked name. Build `org` with teamOrg or partnerOrg from lib/orgs. */
export function OrgLink({ org, className }: { org: Org; className?: string }) {
  return <SunriseOrgLink {...org} link={Link} className={className} />;
}
