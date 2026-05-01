#!/bin/bash
# Double-click this file in Finder. It pushes the ai-operator code
# to your GitHub repo at jaylancaster470-gif/ai-operator.
# If git asks for username/password, use your GitHub username + a
# Personal Access Token (not your account password — GitHub disabled that).

set -e
cd "$(dirname "$0")"

echo "──────────────────────────────────────────"
echo "  AI Operator → GitHub push"
echo "  repo: github.com/jaylancaster470-gif/ai-operator"
echo "──────────────────────────────────────────"
echo

# Ensure the remote is set correctly (idempotent)
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin https://github.com/jaylancaster470-gif/ai-operator.git
else
  git remote add origin https://github.com/jaylancaster470-gif/ai-operator.git
fi

# Make sure we're on main
git branch -M main

echo "Pushing to GitHub…"
git push -u origin main

echo
echo "✓ DONE. Repo: https://github.com/jaylancaster470-gif/ai-operator"
echo
echo "You can close this window now."
echo "(Or press Return to close it automatically.)"
read -r
