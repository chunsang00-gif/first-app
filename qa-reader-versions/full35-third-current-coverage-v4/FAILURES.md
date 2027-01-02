# Preserved failures and corrective action

1. Fresh V1 work-profile native run hit actual NORMAL_WRITER_PENDING_CURRENT_ROW because
   V9's iteration included ordinary IDs again in the generic prospective list. This first process
   emitted stderr (initial tee captured stdout only; no fabricated log). Repaired only this separate
   diagnostic kernel's order: deduplicate first occurrence using Set, append all catalog IDs, and
   retain the original one-current-accepted-row assertion. Intermediate syntax failure is preserved
   as evidence/actual-v1-red-syntax.log. The corrected run actually produced 11/13/12 actual rows.
2. Fresh Money68 V2 initial 14/35 had no integrated rows despite retained explicit money context.
   Root cause: native task allowed-source set had year/hour order, while native buyer strict schema's
   canonical source order is hour/year. Repaired exact task set equality (sort only the task-set
   comparison), strict native schema and exact raw/owner source order remain unchanged; all owner
   digests rebuilt. Initial partial JSON and log preserved. Fresh result 16/35, old13 rows exact.
3. Work65 V3 restored the exact currently qualifying native career-growth flag, fixed native core
   recap plus additional Work65 source-owned ordinary readers, and new current decision comparison.
   V4 adds separate explicit work-schedule group/schema and actual fresh integrated rows; no native
   or V9 full35 gate was relaxed.
