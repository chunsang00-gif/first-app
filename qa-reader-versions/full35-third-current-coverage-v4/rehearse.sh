#!/usr/bin/env bash
set -euo pipefail
p="$(cd "$(dirname "$0")"&&pwd)";src="$(cd "${1:?prepared V9 compact runtime}"&&pwd)";dst="${2:?fresh destination}";[[ ! -e "$dst" && -d "$src/node_modules" ]]
(cd "$p";sha256sum -c PACKAGE_MANIFEST.txt)
mkdir -p "$dst/runtime" "$dst/evidence";dst="$(cd "$dst"&&pwd)"
python - "$src" "$dst/runtime" "$p" <<'PY'
import hashlib,json,pathlib,sys,shutil
src,dst,pkg=map(pathlib.Path,sys.argv[1:]);m=src/'full35-normal-distinct-source-pins-v9.json';sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert sha(m)=='d5d2a0ddb2dc49ae292d3cef86efe7b703bed338a9e6dfc5b7d85ed2920ca28e'
pins=json.loads(m.read_text());assert len(pins)==1276
for f,d in pins.items():
 q=src/f;assert q.is_file() and sha(q)==d,f
 if f.startswith('node_modules/'):continue
 p=dst/f;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(q,p)
shutil.copy2(m,dst/m.name)
for q in (pkg/'source').iterdir():
 assert not (dst/q.name).exists();shutil.copy2(q,dst/q.name)
shutil.copytree(pkg/'source',dst.parent/'source')
for n in ['replay.js','fixtures.json']:shutil.copy2(pkg/n,dst.parent/n)
print('Exact third-chart current diagnostic: 1276 unchanged base pins +',len(list((pkg/'source').iterdir())),'new files')
PY
ln -s "$src/node_modules" "$dst/runtime/node_modules"
cd "$dst"
env -i PATH="$PATH" HOME=/tmp NODE_ENV=test node replay.js ./runtime work65-23 work65-time-edge work65-time-omitted money68-16 stress62-12
