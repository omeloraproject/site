/**
 * What has reached each center, keyed by the Airtable project id. Only add what someone has checked:
 * a photo or video from the center, a receipt, or a message saying it arrived.
 * Photos live in public/imgs/proof. Skip close-ups of children's faces, and never add children's names.
 */
export type ProofPhoto = { src: string; alt: string; caption: string; width: number; height: number };
export type Proof = {
  /** Sent, but not there yet. The site won't call the project done, whatever its Status in Airtable says. */
  onTheWay?: boolean;
  title: string;
  text: string[];
  /** Where someone can check what the text says. */
  source?: { label: string; href: string };
  photos: ProofPhoto[];
};

const at = (name: string) => `/imgs/proof/${name}.webp`;

export const PROOF: Record<string, Proof> = {
  // Computer Lab for Martina's Students
  recK4yJnH8E1buTX6: {
    title: "What's already there",
    text: ["The first 30 laptops have arrived, and students are using them. These pictures come from videos the school sent us in June 2026.", "Why 250 computers for 192 students? The school wants to host WAEC exams, which students take to finish secondary school. The exams are moving to computers, and WAEC says a school needs at least 250 to hold them."],
    source: { label: "Read about the 250-computer rule", href: "https://thenigerialawyer.com/no-going-back-waec-mandates-schools-to-provide-250-computers-power-backup-as-wassce-goes-fully-cbt-in-2026" },
    photos: [
      { src: at("lab-students-with-laptops"), width: 848, height: 478, alt: "Two rows of students in school uniform outside, the front row holding up laptops", caption: "Students at the school with some of the laptops" },
      { src: at("lab-at-the-desks"), width: 478, height: 510, alt: "Three students seen from behind, each working on a laptop at a wooden desk with dividers", caption: "Working at the lab's desks" },
    ],
  },
  // School Supplies for Martina's Students
  rectGEGtmhox34xT4: {
    title: "The delivery",
    text: [
      "Books came to Divine Wounds Orphanage twice. In August 2025, the International Book Project's donation arrived. The pictures of children holding books are from that day.",
      "In October 2025, 400 more books and supplies arrived from us. We don't have pictures of that delivery.",
    ],
    photos: [
      { src: at("martina-books"), width: 1280, height: 576, alt: "About fifty children and staff outside the orphanage, holding up books", caption: "August 2025: books from the International Book Project" },
      { src: at("martina-book-day"), width: 640, height: 360, alt: "A man talking to rows of children on the orphanage steps, who are holding books", caption: "The same day, from a video" },
      { src: at("martina-book-boxes"), width: 1300, height: 779, alt: "Open boxes packed with children's books", caption: "Books packed in boxes" },
      { src: at("martina-care-items"), width: 1320, height: 854, alt: "Packaged blankets, knit hats, bags and small toys laid out on a table", caption: "Blankets, hats, bags and toys to send" },
    ],
  },
  // Care Supplies for 100 Bronx Kids. Photos are on Instagram; add them here when we have the files.
  recST5oEjd6o9GOwv: { title: "The delivery", text: ["The kits were delivered on December 18, 2025."], photos: [] },
  // School Supplies for Emmanuel's Orphans
  rec7DT2ErkNy30Ekf: {
    onTheWay: true,
    title: "Where it is now",
    text: [
      "It isn't there yet. Two boxes went to our shipping company on August 24, 2026, with a projector, laptops, bags and school supplies. They were due in Kampala around October 15, and as of December 24 they're still clearing customs.",
      "They're going to the Meddraphil Love Support Foundation, which is registered with Uganda's National Bureau for Non-Governmental Organisations. We'll post pictures here when they arrive.",
    ],
    photos: [],
  },
};

/** The status to show people. */
export const publicStatus = (id: string, status?: string) => {
  const s = status?.trim() || null;
  return s === "Completed" && PROOF[id]?.onTheWay ? "Active" : s;
};
