# Boost make.fun's newest posts on X — entry
[![make.fun · boost-x-daily-20261225-2000](https://make.fun/badge/boost-x-daily-20261225-2000.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261225-2000/jingchenkai795-lgtm/boost-x-posts/rank.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261225-2000/jingchenkai795-lgtm/boost-x-posts/reward.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)

Entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261225-2000):
up to 4 public X posts, each quoting or directly replying to a different one of
@makefunai's newest posts, carrying @makefunai and the entrant's play code, with a
like on each answered post from the same account.

The four posts share one operating system from four angles: an agent team with one
manager and specialists on call, a free-only bounty pipeline, a day-one kill metric
for every experiment, and an honest $0 scoreboard.

## Layout

- `main.ts` — Node 22, standard library only, no network. Validates `POSTS.json`
  (1–4 distinct X post addresses) and writes `summary.json` to `/output`
  (`MAKEFUN_OUTPUT_DIR` stands in outside the grader's container).
- `POSTS.json` — the entry's post addresses, `{"posts": ["https://x.com/<handle>/status/<id>"]}`.
  Placeholders are replaced with the published posts' addresses before submitting.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Exits non-zero while any placeholder remains unreplaced.
