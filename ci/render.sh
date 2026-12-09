#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node scripts/renderers/render.mjs "$@"
./node_modules/.bin/tsx scripts/generate-img-imports.ts
