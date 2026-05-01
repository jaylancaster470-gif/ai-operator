#!/bin/bash
# Double-click this in Finder. It nukes the broken .git folder
# (left behind by the previous push attempt), re-initializes git
# as your Mac user, and pushes everything to GitHub.

set -e
cd "$(dirname "$0")"

echo "──────────────────────────────────────────"
echo "  AI Operator → GitHub (clean push)"
echo "  repo: github.com/jaylancaster470-gif/ai-operator"
echo "──────────────────────────────────────────"
echo

# 1. Wipe the broken .git directory
echo "Cleaning broken .git directory…"
rm -rf .git
echo "  done."

# 2. Make sure git knows who you are (uses existing config if set)
if [ -z "$(git config --global user.email)" ]; then
  git config --global user.email "pitchmanj@gmail.com"
  git config --global user.name "Jay Lancaster"
fi

# 3. Fresh init + commit
echo "Initializing fresh git history…"
git init -b main
git add -A
git commit -m "ai-operator: initial commit + Dockerfile for Coolify deploy"

# 4. Add remote and push
echo "Pushing to GitHub…"
git remote add origin https://github.com/jaylancaster470-gif/ai-operator.git
git push -u origin main

echo
echo "═════════════════════════════════════════"
echo "  ✓ DONE. Code is live at:"
echo "    https://github.com/jaylancaster470-gif/ai-operator"
echo "═════════════════════════════════════════"
echo
echo "Press Return to close this window."
read -r
