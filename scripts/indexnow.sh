#!/usr/bin/env bash
# Tells Bing (and the search and AI products that use its index) that pages changed, via IndexNow.
# The key is public by design: it only proves that we control knocktwice.ca.
# Runs after a deploy that follows a push; the nightly rebuild skips it.
set -euo pipefail
host=knocktwice.ca
key=e470454fe29991afb3b9ebec6563967f

[ "$(curl -fsSL --retry 5 --retry-all-errors --retry-delay 15 "https://$host/$key.txt")" = "$key" ] || { echo "Key file is not live"; exit 1; }
urls=$(curl -fsSL "https://$host/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//' | jq -R . | jq -s .)
echo "Submitting $(jq length <<<"$urls") pages"
jq -n --arg host "$host" --arg key "$key" --argjson urls "$urls" '{host: $host, key: $key, urlList: $urls}' |
  curl -sS --fail-with-body -X POST -H 'Content-Type: application/json; charset=utf-8' --data-binary @- -w '\nHTTP %{http_code}\n' https://api.indexnow.org/indexnow
