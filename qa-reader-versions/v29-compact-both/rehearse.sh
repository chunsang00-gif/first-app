#!/usr/bin/env bash
set -euo pipefail
SELF=$(cd -- "$(dirname -- "$0")" && pwd)
[[ $# -eq 2 ]] || { echo 'Usage: rehearse.sh REPOSITORY NEW_SCRATCH_ROOT' >&2; exit 2; }
BASE=$(realpath -- "$1"); OUT=$(realpath -m -- "$2")
[[ ! -e "$OUT" && "$OUT" != "$BASE" && "$OUT" != "$BASE/"* && "$OUT" != "$SELF" && "$OUT" != "$SELF/"* ]] || { echo 'Refusing existing or in-repository destination' >&2; exit 2; }
for v in v28-teamwork v28-approach v28-compact-history v28-compact-money v29-source-pair v29-compact-both; do
 (cd "$SELF/../$v"; sha256sum -c OVERLAY_SHA256.txt; if [[ -f REGRESSION_SHA256.txt ]]; then sha256sum -c REGRESSION_SHA256.txt; fi)
done
bash "$SELF/../v27/rehearse.sh" "$BASE" "$OUT"
# Historical variant verification: regression fixtures only; no live owner or
# generation authority from archives. Exact prior source overlays in separate runtimes.
for v in v28-teamwork v28-approach v28-compact-history v28-compact-money; do
 SRC="$SELF/../$v"; R="$OUT/$v-regression"; mkdir -- "$R"; cp -a -- "$OUT/v27-runtime/." "$R/"
 (cd "$R"; sha256sum -c "$SRC/BASE_SHA256.txt")
 cp -- "$SRC/overlay/"* "$R/"; cp -- "$SRC/regression/"* "$R/"
 case "$v" in
 v28-teamwork) RUN=run-v28-teamwork35.js; RAW=actual-v28-teamwork35.json ;;
 v28-approach) RUN=run-v28-approach35.js; RAW=actual-v28-approach35.json ;;
 v28-compact-history) RUN=run-v28-compact35.js; RAW=actual-v28-compact35.json ;;
 v28-compact-money) RUN=run-v28-compact-money35.js; RAW=actual-v28-compact-money35.json ;;
 esac
 SHA=$(cut -d' ' -f1 "$SRC/REGRESSION_SHA256.txt")
 (cd "$R"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-portable-historical-mode-verify.js "$RUN" "$RAW" "$SHA")
done
# Independent V29 lanes from identical V27 runtime. No mixing compact and source-only pair.
for v in v29-source-pair v29-compact-both; do
 SRC="$SELF/../$v"; R="$OUT/$v-runtime"; mkdir -- "$R"; cp -a -- "$OUT/v27-runtime/." "$R/"
 (cd "$R"; sha256sum -c "$SRC/BASE_SHA256.txt")
 cp -- "$SRC/overlay/"* "$R/"
done
cmp "$SELF/../v29-source-pair/overlay/qa-career-growth-assessment-local.js" "$SELF/../v28-teamwork/overlay/qa-career-growth-assessment-local.js"
cmp "$SELF/../v29-source-pair/overlay/qa-career-teamwork-dependency-local.js" "$SELF/../v28-teamwork/overlay/qa-career-teamwork-dependency-local.js"
cmp "$SELF/../v29-source-pair/overlay/qa-decision-evidence-stage-local.js" "$SELF/../v28-approach/overlay/qa-decision-evidence-stage-local.js"
for f in qa-decision-evidence-stage-local.js qa-decision-followthrough-compact-proof.js qa-decision-followthrough-compact-v2-proof.js report-release-gate.js; do cmp "$SELF/overlay/$f" "$SELF/../v28-compact-history/overlay/$f"; done
for f in qa-compact-integrated-money-v3.js qa-integrated-duration-local.js qa-integrated-money-current-proof.js report-server-contract.js server.js; do cmp "$SELF/overlay/$f" "$SELF/../v28-compact-money/overlay/$f"; done
(cd "$OUT/v29-source-pair-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v29-teamwork-approach35.js; echo '3e149512e8c3ea1c3ec814bafbaac667dedcfac08ee4bfc51297da3df4373a55  actual-v29-teamwork-approach35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v29-teamwork-approach35-tests.js)
(cd "$OUT/v29-compact-both-runtime"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node run-v29-compact-both35.js; echo '43d46bb4a030540b139391564e7a04a05c70c8ae2159f81b10172cbe49cfc4e1  actual-v29-compact-both35.json' | sha256sum -c -; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v29-compact-both-tests.js)
# Mutate only disposable scratch copies, never the source package or canonical runtime.
mkdir -- "$OUT/v29-source-pin-probe" "$OUT/v29-compact-pin-probe"
cp -a -- "$OUT/v29-source-pair-runtime/." "$OUT/v29-source-pin-probe/"
cp -a -- "$OUT/v29-compact-both-runtime/." "$OUT/v29-compact-pin-probe/"
(cd "$OUT/v29-source-pin-probe"; for f in qa-career-growth-assessment-local.js qa-career-teamwork-dependency-local.js qa-decision-evidence-stage-local.js; do printf '\n// wrong pin\n' >> "$f"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v29-pin-tests.js mutated; cp -- "$OUT/v29-source-pair-runtime/$f" "$f"; done; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v29-pin-tests.js active)
(cd "$OUT/v29-compact-pin-probe"; env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node qa-v29-pin-probe.js)
