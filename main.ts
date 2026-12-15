// Entry program for the make.fun Boost-X daily bounty (Node 22, standard library only).
//
// The entry itself is four public quote posts on X, listed in POSTS.json at the
// repository root. The grader only needs that list delivered: this program reads
// POSTS.json, sanity-checks that it names between one and four X status URLs, and
// writes the same list to POSTS.json in the output directory, then exits 0.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);

const posts =
  parsed !== null && typeof parsed === 'object' && 'posts' in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must name between 1 and 4 posts');
  process.exit(1);
}

for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`not an X status URL: ${String(post)}`);
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error('POSTS.json names the same post twice');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), `${JSON.stringify({ posts }, null, 2)}\n`);
console.log(`wrote ${posts.length} post URLs to ${join(outputDir, 'POSTS.json')}`);
