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
const HOSTS = new Set(['x.com', 'twitter.com']);
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;
const STATUS_ID = /^\d{1,25}$/;

interface ParsedPost {
  url: string;
  handle: string;
  statusId: string;
}

// Parse one candidate address strictly: https only, x.com/twitter.com host,
// exactly /<handle>/status/<id>, no query string, fragment, or extra segments.
// Returns null for anything else (placeholders, profile links, tracking URLs).
function parsePost(value: unknown): ParsedPost | null {
  if (typeof value !== 'string') return null;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (!HOSTS.has(parsed.hostname)) return null;
  if (parsed.search !== '' || parsed.hash !== '') return null;
  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parts.length !== 3 || parts[1] !== 'status') return null;
  const [handle, , statusId] = parts;
  if (!HANDLE.test(handle) || !STATUS_ID.test(statusId)) return null;
  return { url: value, handle, statusId };
}

const raw = readFileSync(join(here, 'POSTS.json'), 'utf8');
const data: unknown = JSON.parse(raw);
const posts: unknown[] =
  data !== null && typeof data === 'object' && Array.isArray((data as { posts?: unknown }).posts)
    ? ((data as { posts: unknown[] }).posts)
    : [];

const problems: string[] = [];
if (posts.length === 0) problems.push('POSTS.json names no posts');
if (posts.length > MAX_POSTS) problems.push(`POSTS.json names ${posts.length} posts, more than ${MAX_POSTS}`);

const seenStatusIds = new Set<string>();
const handles = new Set<string>();
const ready: string[] = [];
const readyParsed: ParsedPost[] = [];
const pending: string[] = [];
for (const post of posts) {
  const parsed = parsePost(post);
  if (parsed === null) {
    pending.push(String(post));
    continue;
  }
  // Key duplicates on the status id alone: the same post named once via
  // x.com and once via twitter.com is still one post, not two entries.
  if (seenStatusIds.has(parsed.statusId)) {
    problems.push(`duplicate post (status ${parsed.statusId}): ${parsed.url}`);
  }
  seenStatusIds.add(parsed.statusId);
  handles.add(parsed.handle.toLowerCase());
  ready.push(parsed.url);
  readyParsed.push(parsed);
}
if (handles.size > 1) {
  problems.push(
    `posts come from ${handles.size} different accounts (${[...handles].sort().join(', ')}); ` +
      'all entry posts must be from the same account',
  );
}
if (pending.length > 0) {
  problems.push(`${pending.length} placeholder(s) still to replace with published post addresses: ${pending.join(', ')}`);
}

mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, 'summary.json'),
  JSON.stringify(
    {
      schema_version: 2,
      bounty: 'boost-x-daily-20261225-2000',
      valid: problems.length === 0,
      max_posts: MAX_POSTS,
      account: handles.size === 1 ? [...handles][0] : null,
      posts_named: posts.length,
      posts_ready: ready,
      status_ids: readyParsed.map((post) => post.statusId),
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
