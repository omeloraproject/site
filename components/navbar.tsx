import { SiteNavbar } from "@omelora/sunrise/navbar";
import { BRIDGE_URL } from "@/lib/fundraise";

export default function Navbar() {
  return (
    <SiteNavbar
      origin="https://www.omelora.org"
      signIn={[{ label: "Club login", href: `${BRIDGE_URL}/clubs` }, { label: "Volunteer login", href: `${BRIDGE_URL}/dashboard` }]}
    />
  );
}
