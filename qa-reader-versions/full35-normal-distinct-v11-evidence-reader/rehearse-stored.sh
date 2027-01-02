#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)"
a="$(realpath "${1:?actual stored V11 contract wrapper JSON}")"
(cd "$p";sha256sum -c PACKAGE_MANIFEST.txt)
expected="$(awk '{print $1}' "$p/ORIGINAL-ARTIFACT.sha256")"
[[ "$(sha256sum "$a"|awk '{print $1}')" == "$expected" ]]
cd "$p"
ARTIFACT="$a" node proof-test.js
ARTIFACT="$a" node actual-artifact-display-test.js
