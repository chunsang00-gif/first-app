#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)";prior="$(cd "${3:-$p/../work65-normal-third-merged-v6}"&&pwd)";src="$(cd "${1:?prepared exact compact V9 runtime}"&&pwd)";dst="${2:?fresh destination}";[[ ! -e "$dst" && -d "$src/node_modules" ]]
(cd "$p";sha256sum -c PACKAGE_MANIFEST.txt);(cd "$prior";sha256sum -c PACKAGE_MANIFEST.txt);[[ "$(sha256sum "$prior/PACKAGE_MANIFEST.txt"|cut -d' ' -f1)" == 8bfe216212670de2055bc7c406c7ece724ddd8d15ca0ddd5676314b2e7045a35 ]]
mkdir -p "$dst/runtime";dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" "$prior" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg,prior=map(pathlib.Path,sys.argv[1:]);m=src/'full35-normal-distinct-source-pins-v9.json';sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert sha(m)=='d5d2a0ddb2dc49ae292d3cef86efe7b703bed338a9e6dfc5b7d85ed2920ca28e'
pins=json.loads(m.read_text());assert len(pins)==1276
for f,d in pins.items():
 q=src/f;assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 r=dst/f;r.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,r)
shutil.copy2(m,dst/m.name)
for root,sd in [(prior,'base-v4-overlay'),(prior,'source'),(pkg,'overlay')]:
 for q in (root/sd).iterdir():
  assert not (dst/q.name).exists();shutil.copy2(q,dst/q.name)
 shutil.copytree(root/sd,dst.parent/sd)
for n in ['replay-v7.js','fixtures-v7.json']:shutil.copy2(pkg/n,dst.parent/n)
print('Exact 1276 V9 pins +14 V4 +18 current merged +3 guarded editorial overlays')
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules";cd "$dst"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node replay-v7.js ./runtime
