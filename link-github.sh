#!/usr/bin/env bash
# Links /Users/tanmayk/Web_Projects/film-ledger to github.com/tanmayDev98/film-ledger
# Keeps the 5 existing commits on the remote, then adds one commit that flattens
# film-ledger/* up to the repo root to match your local layout.
#
# Run from Terminal:   cd ~/Web_Projects/film-ledger && bash link-github.sh

set -euo pipefail

REPO="/Users/tanmayk/Web_Projects/film-ledger"
REMOTE="https://github.com/tanmayDev98/film-ledger.git"

cd "$REPO"

# --- clean up artifacts left by the sandboxed setup (it can't delete files) ---
rm -f .git/index.lock
rm -rf _gitlock_trash
find .git/objects -name 'tmp_obj_*' -delete 2>/dev/null || true

# --- repo + remote should already exist; make it idempotent anyway ---
[ -d .git ] || git init -b main
git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REMOTE"
git remote set-url origin "$REMOTE"

echo "==> remote:"
git remote -v

# --- adopt the remote's history ---
git fetch origin main
git update-ref refs/heads/main FETCH_HEAD
git symbolic-ref HEAD refs/heads/main
git reset                       # index back to HEAD, working tree untouched
git checkout -- LICENSE         # keep the LICENSE that only exists on the remote

# --- stage everything: this reads as film-ledger/* -> root renames ---
git add -A

echo
echo "==> staged changes:"
git status -s
echo
echo "==> rename detection:"
git diff --cached -M --stat | tail -20
echo

read -r -p "Commit and push to origin/main? [y/N] " ans
[[ "$ans" =~ ^[Yy]$ ]] || { echo "Stopped. Nothing committed."; exit 0; }

git commit -m "Flatten app to repo root; add curation notes and TV Time export archives"
git branch --set-upstream-to=origin/main main 2>/dev/null || true
git push origin main

echo
echo "Done. Linked to $REMOTE"
git log --oneline -3
