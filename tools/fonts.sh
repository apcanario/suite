#!/bin/sh
# tools/fonts.sh <clone of rstr>: makes the font packs of rstr again. `node tools/apps.mjs make rstr` gives it a clone at the commit of the lock.
# It runs the own tool of rstr, which gets the fonts from npm, and then tools/fonts.py. About two minutes. Needs Python 3 and the network.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 -m venv "$tmp/venv"
"$tmp/venv/bin/pip" install -q --only-binary :all: --require-hashes -r "$here/fonts.txt"
(cd "$1" && "$tmp/venv/bin/python" tools/fetch_fonts.py --from npm --out "$tmp/fonts")
"$tmp/venv/bin/python" "$here/fonts.py" "$tmp/fonts"
