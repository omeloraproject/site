import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { read } from "@/posts/lib/read.mjs";

const SAVED = join(process.cwd(), "posts/saved"), PICTURES = join(process.cwd(), "public/handbook/posts");

/** The first saved post of a type, as the text file it's made from. */
function saved(type: string) {
  const file = readdirSync(SAVED).sort().find((f) => read(readFileSync(join(SAVED, f), "utf8")).type?.id === type);
  return file ? { name: file.replace(/\.txt$/, ""), text: readFileSync(join(SAVED, file), "utf8").trim() } : null;
}

/** Pictures of that post. Only official types have them here, because this page is public and the others show people. */
export function pictures(type: string) {
  const name = saved(type)?.name; if (!name || !existsSync(PICTURES)) return [];
  return readdirSync(PICTURES).filter((f) => f.startsWith(`${name}-`)).sort().map((f) => ({ src: `/handbook/posts/${f}` }));
}

export function Example({ type }: { type: string }) {
  const post = saved(type);
  return post && <pre className="hp-file" tabIndex={0}>{post.text}</pre>;
}
