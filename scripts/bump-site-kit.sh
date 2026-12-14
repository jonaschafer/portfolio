#!/bin/sh
# Re-stamp every prototype's link to the shared site sheet with a hash of its contents.
# Cloudflare gives .css a 4 hour browser cache whatever our headers say, so a new
# ?v= is the only way an edit to site.css reaches people right away.
# Run after any change to public/play/prototypes/site-kit/site.css, then commit.
set -e
cd "$(dirname "$0")/.."
v=$(shasum public/play/prototypes/site-kit/site.css | cut -c1-8)
grep -rl 'site-kit/site.css' public/play/prototypes --include=index.html | while read -r f; do
  sed -i '' -E "s#/play/prototypes/site-kit/site\.css(\?v=[0-9a-f]+)?\"#/play/prototypes/site-kit/site.css?v=$v\"#" "$f"
done
echo "site-kit/site.css?v=$v"
