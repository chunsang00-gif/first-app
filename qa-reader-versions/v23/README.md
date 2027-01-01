# V23 private combined natural current-reference version

This is a QA-only, typed-stress/handover 63-field development proof. No ordinary checkout, provider, merchant, paid receipt, deployment or customer readiness is implied.

Run `bash qa-reader-versions/v23/rehearse.sh /path/to/repository /new/scratch/path`. The repository must contain an exact historical pre-backup21 commit (local 10a8a6b1939b96940e07442b0f368a1ee94e87a6 or remote 01bb8e8fbb5db8ffb734a039ce6fd9b14271f088), exact common tree 12fafec90c32883a544a2d0760e9f512b7e04ed3, and existing pinned node dependencies. Current HEAD is not used. The colocated existing V81 package is checked against exact manifest hashes.

The script archives the historical tree into a new scratch directory, checks V6/V7/V8/V81 manifests, reruns historical month and source-only risk reports, independently recreates V71 and V81 from source, then applies only exact V23 files and runs all five mode controls (active, historical default, clean historical with risk module absent, mixed partial, unknown digest). It executes the original frozen tests unchanged against fresh V71/V81 artifacts, exact body/owner comparisons, grammar, copy/malformed and QA checks. Detector hashes are pinned and never rewritten. The six current/old source pins are preserved. All calls run keyless with test environment; the ordinary root files and older version manifests are untouched.

Expected V23 exact actual JSON SHA256 02ba31209223f6bdd09312f7e9fab573ba5cd1ef27512663e9a9dee41165fa17; raw semantic rows 40e553e0515ef1d24f29ec8f8fee6a35675d9c3691c8655e8316df749d3f4e70. This is separate from V9 source-only stress/handover 57-field proof, not a union. V23 retains 35 topics across 12 chapters, QA0/0 plus four disclosed semantic review findings, private only. 
