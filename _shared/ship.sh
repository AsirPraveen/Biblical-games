#!/bin/bash
# ship.sh <folder> "<commit subject>"   commits one project's folder and pushes the one repo
cd "/d/apps/Biblical games" || exit 1
[ -d "$1" ] || { echo "no folder $1"; exit 1; }
git add -A -- "$1"; git diff --cached --stat | tail -1
git commit -qm "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" || exit 1
git push -q origin main; git status -sb | head -2
