#!/usr/bin/env bash
# Builds the site as plain static pages for GitHub Pages (output: ./out).
# GitHub Pages has no server, so the estimate API route is left out and the
# form hands the visitor's answers to their own email app instead.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf src/app/api
export STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_SITE=1
npx next build
touch out/.nojekyll
