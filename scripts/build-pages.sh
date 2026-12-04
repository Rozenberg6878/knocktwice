#!/usr/bin/env bash
# Builds the site as plain static pages for GitHub Pages (output: ./out).
# GitHub Pages has no server, so the estimate API route is left out and the
# form hands the visitor's answers to their own email app instead.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf src/app/api
export STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_SITE=1
npx next build
# Keep CSS/JS files from earlier deploys online, so a browser holding an
# older cached page still finds its stylesheet (see legacy-static/).
cp -R --update=none legacy-static/. out/_next/static/
touch out/.nojekyll
