// Reads the post language and our colors. No drawing here, so the handbook pages can use it too.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The website reads these files while it builds, from its own folder.
export const HERE = [join(process.cwd(), "posts"), join(dirname(fileURLToPath(import.meta.url)), "..")].find((p) => existsSync(join(p, "types")));
/** @type {{ name: string, hex: string, box: string, words: string, edge: string }[]} */
export const COLORS = JSON.parse(readFileSync(join(HERE, "colors.json"), "utf8"));
/** The same list, read again, so the handbook always shows the latest. @returns {typeof COLORS} */
export const readColors = () => JSON.parse(readFileSync(join(HERE, "colors.json"), "utf8"));
// private.json stays on your computer. It says where the photos of people and our headline font are.
const local = join(HERE, "private.json");
export const SETTINGS = { ...JSON.parse(readFileSync(join(HERE, "settings.json"), "utf8")), ...(existsSync(local) ? JSON.parse(readFileSync(local, "utf8")) : {}) };
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const color = (name) => COLORS.find((c) => same(c.name, name ?? ""));
export const fileName = (name) => name.trim().toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-");

/** Every post type, from its page in types/. The page is the instructions and the rules: its "What to write" list says which lines a post needs. */
export const readTypes = () => readdirSync(join(HERE, "types")).filter((f) => f.endsWith(".md")).map((f) => {
  const text = readFileSync(join(HERE, "types", f), "utf8"), [head, ...rest] = text.split(/\n(?=## )/), get = (k) => head.match(new RegExp(`^${k}: (.+)$`, "m"))?.[1].trim() ?? "";
  const list = rest.find((s) => s.startsWith("## What to write")) ?? "";
  const fields = [...list.matchAll(/^- \*\*(.+?)\*\*( \(optional\))?/gm)].map(([, name, optional]) => ({ name, needed: !optional }));
  return { id: f.replace(/\.md$/, ""), name: head.match(/^# (.+)$/m)[1], status: get("Status"), order: Number(get("Order")) || 99, intro: head.split("\n").filter((l) => l && !/^(#|Status:|Order:)/.test(l)).join(" "), body: rest.join("\n"), fields };
}).sort((a, b) => a.order - b.order);
export const TYPES = readTypes();

/**
 * Turns a post's text into { type, fields, slides, steps, caption }. A line is "Name: words". Slides, steps and the caption come after the first lines.
 * @param {string} text
 * @returns {{ type?: (typeof TYPES)[number], fields: Record<string, string>, slides: { head: string, big: string, body: string }[], steps: { head: string, big: string, body: string }[], caption: string }}
 */
export function read(text) {
  const post = { fields: {}, slides: [], steps: [], caption: "" }; /** @type {any} */ let at = null;
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim(), slide = line.match(/^(Slide|Step): *(.+)$/i);
    if (at !== "caption" && line.startsWith("//")) continue;
    if (slide) { at = { head: slide[2], big: "", body: "" }; (slide[1].toLowerCase() === "step" ? post.steps : post.slides).push(at); continue; }
    if (/^Caption:/i.test(line)) { at = "caption"; post.caption = line.replace(/^Caption: */i, ""); continue; }
    if (at === "caption") { post.caption += `\n${raw.trimEnd()}`; continue; }
    if (at) { const big = line.match(/^Big: *(.+)$/i); if (big) at.big = big[1]; else if (line) at.body += (at.body ? " " : "") + line; continue; }
    if (!line) continue;
    const pair = line.match(/^([A-Za-z][A-Za-z ]*?): *(.*)$/); if (!pair) throw new Error(`I can't read this line: "${line}". Each line should look like "Title: some words".`);
    post.fields[pair[1].toLowerCase()] = pair[2];
  }
  post.caption = post.caption.trim(); post.type = TYPES.find((t) => same(t.name, post.fields.type ?? "")); return post;
}

/** What needs fixing before a post can be drawn, in plain words. */
export function problems(post) {
  if (!post.type) return [`"Type: ${post.fields.type ?? ""}" isn't a post type. Choose one of: ${TYPES.map((t) => t.name).join(", ")}.`];
  const out = [], known = new Set(["type", "focus", "zoom", ...post.type.fields.map((f) => f.name.toLowerCase())]);
  for (const f of post.type.fields) { const k = f.name.toLowerCase(), has = k === "slide" ? post.slides.length : k === "step" ? post.steps.length : k === "caption" ? post.caption : post.fields[k]; if (f.needed && !has) out.push(`A ${post.type.name} post needs a "${f.name}:" line.`); }
  for (const k of Object.keys(post.fields)) if (!known.has(k)) out.push(`"${k}" isn't used by ${post.type.name} posts. This type uses: ${post.type.fields.map((f) => f.name).join(", ")}.`);
  if (post.slides.length && !known.has("slide")) out.push(`${post.type.name} posts are a single picture, so they can't have slides.`);
  if (post.steps.length && !known.has("step")) out.push(`${post.type.name} posts don't use steps.`);
  if (post.steps.length > 4) out.push("Four steps is the most that fits. Combine some, or make a second post.");
  if (post.slides.length > 9) out.push("A post can have at most 9 slides after the first picture.");
  if (post.fields.color && !color(post.fields.color)) out.push(`"${post.fields.color}" isn't one of our colors. Choose one of: ${COLORS.map((c) => c.name).join(", ")}.`);
  if (["quote", "research", "news", "impact", "update"].includes(post.type.id) && ["dark", "white"].includes(color(post.fields.color)?.words ?? "")) out.push(`${color(post.fields.color).name} is too light to go behind light words. Choose one of: ${COLORS.filter((c) => c.words === "cream").map((c) => c.name).join(", ")}.`);
  if (post.fields.slant && !/^(yes|no)$/i.test(post.fields.slant)) out.push('Write "Slant: yes" to tilt the button, or leave the line out to keep it level.');
  if (post.fields.card && !/^(yes|no)$/i.test(post.fields.card)) out.push('Write "Card: yes" to put the words on a blue card, or leave the line out.');
  if (post.type.id === "volunteer" && !post.fields.photo === !post.fields.cutout) out.push('A Volunteer opportunity post needs either a "Photo:" line or a "Cutout:" line.');
  const all = [...Object.values(post.fields), ...[...post.slides, ...post.steps].flatMap((s) => [s.head, s.big, s.body]), post.caption].join("\n"); if (all.includes("—")) out.push("Take out the em dash and write it as a sentence.");
  return out;
}

/** Finds a photo by name: free photos here in photos/, and photos of people in a private folder on this computer. */
export function findPhoto(name, folders) {
  const id = fileName(name);
  for (const folder of folders) for (const ext of [".jpg", ".png"]) { const file = join(folder, id + ext); if (existsSync(file)) { const notes = join(folder, "photos.json"); return { file, ...(existsSync(notes) ? JSON.parse(readFileSync(notes, "utf8"))[id] : {}) }; } }
  const names = folders.filter(existsSync).flatMap((f) => readdirSync(f)).filter((f) => /\.(jpg|png)$/.test(f)).map((f) => f.replace(/\.\w+$/, "").replace(/-/g, " "));
  throw new Error(`I can't find a photo called "${name}". These are saved: ${names.join(", ")}.`);
}
