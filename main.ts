// Boost make.fun's newest posts on X — entry program (Node 22, standard library only, no network).
//
// The entry itself is up to 4 public X posts, each quoting or directly replying to a
// different one of @makefunai's newest posts, carrying @makefunai and the entrant's
// play code, with a like on each answered post. POSTS.json beside this file names the
// posts' addresses. This program validates that list and writes a summary to /output
// (MAKEFUN_OUTPUT_DIR stands in outside the grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 4;
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;

const raw = readFileSync(join(here, 'POSTS.json'), 'utf8');
const data: unknown = JSON.parse(raw);
const posts: unknown[] =
  data !== null && typeof data === 'object' && Array.isArray((data as { posts?: unknown }).posts)
    ? ((data as { posts: unknown[] }).posts)
    : [];

const problems: string[] = [];
if (posts.length === 0) problems.push('POSTS.json names no posts');
if (posts.length > MAX_POSTS) problems.push(`POSTS.json names ${posts.length} posts, more than ${MAX_POSTS}`);

const seen = new Set<string>();
const ready: string[] = [];
const pending: string[] = [];
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    pending.push(String(post));
    continue;
  }
  if (seen.has(post)) problems.push(`duplicate post address: ${post}`);
  seen.add(post);
  ready.push(post);
}
if (pending.length > 0) {
  problems.push(`${pending.length} placeholder(s) still to replace with published post addresses: ${pending.join(', ')}`);
}

mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, 'summary.json'),
  JSON.stringify(
    {
      bounty: 'boost-x-daily-20261225-2000',
      posts_named: posts.length,
      posts_ready: ready,
      posts_pending: pending,
      problems,
    },
    null,
    2,
  ) + '\n',
);

if (problems.length > 0) {
  console.error(`POSTS.json is not submission-ready:\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`OK: ${ready.length} post(s) named in POSTS.json`);
}
