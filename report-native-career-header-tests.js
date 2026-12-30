'use strict';
// Native ordinary header is bound to exact delivered anchor, while the
// old canonical provider/schema/decoder remains unchanged when unmarked.
const assert=require('node:assert/strict'),W=require('./report-generation-request'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),wire=require('./report-wire'),schema=require('./report-schema.json'),H=require('./report-native-career-header');
const old=require('./report-paid-career-decade-reading');
const fixtures=require('./report-career-workstyle-reader-v2-tests').representatives(),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
let denied=0;const rows=[];
for(const f of fixtures){
 const prior=structuredClone(f.prompt);delete prior.qaWorkstyleReaderPreview;
 const unmarked=W.compile(prior),unmarkedSchema=W.schema(prior,wire.schemaFor(prior,schema));
 const p={...prior,paidNativeWorkstyleReader:true},c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),chapter=c.task.chapters.career,proof=chapter.topics.workstyle.sourceOwnedNativeWorkstyleReader,h=chapter[H.marker];
 assert(h);assert.deepEqual(h,H.build(p,chapter,c.source));assert.deepEqual(h.priorHeader,old.canonicalCareerChapterHeader(p.facts,chapter));assert.notDeepEqual(h.priorHeader,H.effective(p,chapter,c.source));assert.deepEqual(P.inspect(p,c,s),[]);
 const fields=s.properties.chapters.properties.career.properties;
 assert.deepEqual(fields.title.enum,[h.title]);assert.deepEqual(fields.keyJudgment.enum,[h.keyJudgment]);
 const raw=structuredClone(f.response);raw.chapters.career.title=h.title;raw.chapters.career.keyJudgment=h.keyJudgment;
 raw.chapters.career.paragraphs.workstyle={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 const snapshot=structuredClone(raw),d=D.decode(raw,p);assert.deepEqual(raw,snapshot);H.assertSection(p,c,d.sections);
 // Original historical header remains exact under old unmarked contract.
 assert.equal(unmarked.task.chapters.career[H.marker],undefined);
 assert.deepEqual(unmarkedSchema.properties.chapters.properties.career.properties.title.enum,[h.priorHeader.title]);
 assert.deepEqual(unmarkedSchema.properties.chapters.properties.career.properties.keyJudgment.enum,[h.priorHeader.keyJudgment]);
 // RED is exact old visible header on the otherwise valid new body.
 for(const edit of [r=>{r.chapters.career.title=h.priorHeader.title;r.chapters.career.keyJudgment=h.priorHeader.keyJudgment;},r=>r.chapters.career.title+='!',r=>r.chapters.career.keyJudgment+='!']){
  const bad=structuredClone(raw);edit(bad);assert.throws(()=>D.decode(bad,p));denied++;
 }
 for(const edit of [r=>delete r.task.chapters.career[H.marker],r=>r.task.chapters.career[H.marker].keyJudgment+='!',r=>r.task.chapters.career[H.marker].title+='!',r=>r.task.chapters.career[H.marker].sourceRefs.reverse(),r=>r.task.chapters.career[H.marker].priorHeader.keyJudgment+='!',r=>r.source[proof.sourceRefs[0]].stem='변조']){
  const bad=structuredClone(c);edit(bad);assert(P.inspect(p,bad,s).length);denied++;
 }
 for(const field of ['title','keyJudgment']){const bad=structuredClone(s);bad.properties.chapters.properties.career.properties[field].enum=[h.priorHeader[field]];assert(P.inspect(p,c,bad).length);denied++;}
 for(const edit of [x=>x.keyJudgment+='!',x=>x.title+='!',x=>x.bodyTopics=[],x=>x.body[0]+='!',x=>x.bodyLabels[0]+='!',x=>x.evidence[0]+='!']){
  const bad=structuredClone(d);edit(bad.sections[0]);assert.throws(()=>H.assertSection(p,c,bad.sections));denied++;
 }
 for(const edit of [q=>q.paidNativeWorkstyleReader=false,q=>q.requestedSections=['money'],q=>q.qaUnexpectedPreview=true]){
  const bad=structuredClone(p);edit(bad);assert.throws(()=>H.build(bad,chapter,c.source));denied++;
 }
 assert.throws(()=>H.build(Object.create(p),chapter,c.source));denied++;
 rows.push({role:h.roleKey,title:h.title,keyJudgment:h.keyJudgment,unmarkedPayloadHash:hash(unmarked),unmarkedSchemaHash:hash(unmarkedSchema)});
}
assert.equal(rows.length,4);assert.equal(denied,84);
// Independently frozen pre-promotion unmarked payload and schema hashes.
assert.deepEqual(rows.map(x=>[x.unmarkedPayloadHash,x.unmarkedSchemaHash]),[
 ['bf23ccb18bfabee4ea50317a3f29c2458d5f6d7b732816a1703d540111540a1f','c21241ee9dd5bf0c3b3787d1f4d1bcc29db15322b47718af1572cfea0795687a'],
 ['96c5125d63fef59a25cc7061613f647b32123fd3291707dff6fe7ba82140a309','3ee071c1120c23a39bd6b69e513f206467354422867452311c74115fdd4c51b3'],
 ['6adb15faabc1272914cf6e33fe5852d80044a646d966a3ddad856f5c0c8ef1ae','6e3e05f54a24b2bd8d360044d5b257154f9339b1b8cfccb8c248420d16a03a04'],
 ['d94787a898bda2cf2b5a91f570b99aee0f99d077a68637235e8b5d02865a59b1','1aba8921e576116c3ac05c0731623527e0a474f38c798583e2d541ae00bad1f7']
]);
console.log(JSON.stringify({status:'pass',rows,denied,actualProviderCalls:0,saleApproved:false}));
