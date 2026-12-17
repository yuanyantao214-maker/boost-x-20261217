// Boost hand-in for the Dec 17 round: validate the four quote
// posts listed in POSTS.json, then copy the file to the output
// directory exactly as written.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const POST_LINK = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})$/;
const HOUSE = "makefunai";

function setting(name: string, fallback: string): string {
  const raw = process.env[name]?.trim();
  return raw ? raw : fallback;
}

function readPosts(dir: string): { raw: string; links: string[] } {
  const raw = readFileSync(join(dir, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  const links = parsed.posts.map((item, index) => {
    if (typeof item !== "string" || !item.trim()) {
      throw new Error(`posts[${index}] is not a link`);
    }
    return item.trim();
  });
  return { raw, links };
}

function checkPosts(links: string[]): string {
  if (links.length < 1 || links.length > 4) {
    throw new Error(`want 1 to 4 posts, found ${links.length}`);
  }
  const seen = new Set<string>();
  let author = "";
  for (const link of links) {
    const match = POST_LINK.exec(link);
    if (!match) throw new Error(`bad post link: ${link}`);
    const handle = match[1].toLowerCase();
    if (handle === HOUSE) throw new Error("house post in list");
    if (!author) author = handle;
    if (handle !== author) throw new Error("more than one author");
    if (seen.has(match[2])) throw new Error(`repeat post ${match[2]}`);
    seen.add(match[2]);
  }
  return author;
}

function checkSpacing(ids: bigint[]): number {
  let widestGapSeconds = 0;
  for (let i = 1; i < ids.length; i++) {
    const gapSeconds = Number((ids[i] - ids[i - 1]) >> 22n) / 1000;
    if (gapSeconds < 0) throw new Error("negative post gap");
    if (gapSeconds > widestGapSeconds) widestGapSeconds = gapSeconds;
  }
  return widestGapSeconds;
}

const root = setting("MAKEFUN_BOT_DIR", ".");
const { raw, links } = readPosts(root);
const author = checkPosts(links);
// Links stay in posting order; ids grow with time on X, so a
// shuffled list is a sign the file was pasted together wrong.
const ids = links.map((link) => BigInt(POST_LINK.exec(link)![2]));
for (let i = 1; i < ids.length; i++) {
  if (ids[i] <= ids[i - 1]) throw new Error("posts out of order");
}
const spanSeconds = Number((ids[ids.length - 1] - ids[0]) >> 22n) / 1000;
if (spanSeconds > 86400) throw new Error("posts span over a day");
const outDir = setting("MAKEFUN_OUTPUT_DIR", "/output");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw, "utf8");
const widestGapSeconds = checkSpacing(ids);
console.log(
  `handed in ${links.length} posts by @${author} within ${spanSeconds}s, widest gap ${widestGapSeconds}s`,
);
