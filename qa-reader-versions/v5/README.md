# Reader v5 private versioned developer rehearsal

V5 retains historical default reader source and V4 overlay byte-for-byte. This is a separate offline version; never copied into the ordinary customer path and cannot authorize paid delivery.

Run on committed V5 source with the exact runtime/default hashes:
```sh
bash qa-reader-versions/v5/rehearse.sh /absolute/path/to/repository /tmp/new-reader-v5-run
```
The runner verifies runtime/default source and immutable V4/V5 overlay hashes, archives the committed source to a fresh directory, uses existing pinned dependencies (no provider/network/install), and overlays only in scratch. It independently regenerates V3, V4 and V5 with exact retained raw hashes, and runs V4/V5 private guard tests. V4's earlier rehearsal remains immutable at the historical V4 runtime revision; V5 verifies V4 output under the merged runtime. New V5 adds only one distinct positional earning source pair to the existing earning row, keeps free recap disclosed, retains 12/35, old other34/final/cover/admissions/atomic checkpoints, and does not claim normal, paid or sale readiness. Ordinary and historical default tests run separately.
