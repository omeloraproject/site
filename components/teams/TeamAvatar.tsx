import { OrgIcon } from "@omelora/sunrise/org-link";

const SIZES = { sm: 36, md: 48, lg: 80 };

/** A Team's logo, or its initials on a steady color when there is no logo. */
export function TeamAvatar({ id, name, logoUrl, size = "md" }: { id: string; name: string; logoUrl: string | null; size?: "sm" | "md" | "lg" }) {
  return <OrgIcon id={id} name={name} imageUrl={logoUrl} size={SIZES[size]} />;
}
