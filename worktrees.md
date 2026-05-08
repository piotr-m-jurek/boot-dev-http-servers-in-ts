# Git Worktree Workflow

## Core concept
A worktree lets you check out a branch into a **separate directory** without cloning the repo. All worktrees share the same `.git` — so commits, refs, and remotes are instantly visible across all of them.

---

## Setup

```bash
# List existing worktrees
git worktree list

# Add a worktree for an existing branch
git worktree add ../repo-feature feature-branch

# Add a worktree + create a new branch in one step
git worktree add -b feature-branch ../repo-feature main

# Remove when done
git worktree remove ../repo-feature
git worktree prune  # cleans up stale metadata
```

---

## Common patterns

**1. Hotfix while mid-feature**
```
main-dir/     ← feature work in progress (no stash needed)
main-hotfix/  ← check out main, apply fix, push, done
```

**2. Parallel review**
```
main-dir/     ← your work
main-pr-123/  ← reviewer reads/runs colleague's PR branch
```

**3. Long-lived environments**
```
repo-main/
repo-staging/
repo-prod/    ← each tracks its own branch permanently
```

---

## Key rules

- You **cannot** check out the same branch in two worktrees simultaneously — git will reject it
- Each worktree has its own `HEAD`, index, and working tree
- `node_modules`, build artifacts, `.env` etc. are **not shared** — each worktree needs its own setup
- Branches created in one worktree are immediately visible in all others

---

## Recommended directory layout

Keep worktrees **siblings**, not nested:

```
~/dev/
  myrepo/          ← main worktree (clone root)
  myrepo-hotfix/   ← git worktree add
  myrepo-review/   ← git worktree add
```

Never nest a worktree inside the main repo directory.

---

## When it's worth it vs. not

| Situation | Use worktrees? |
|---|---|
| Hotfix while mid-feature | Yes |
| Reviewing a PR that needs to run locally | Yes |
| Long-lived parallel branches (e.g. release trains) | Yes |
| Just switching branches quickly | No — `git switch` is simpler |
| Short-lived spike you'll throw away | No — a stash or temp branch is lighter |
