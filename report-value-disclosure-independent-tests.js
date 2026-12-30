'use strict';
// Independent end-to-end public coverage, actual restored mock receipts and
// legacy/order compatibility checks. No provider, merchant or production calls.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const coverage=require('./report-product-coverage'),offers=require('./report-checkout-offer');
const money=require('./qa-authored-money-full-rehearsal');
const mbti=['information','judgment','energy','planning'].map(t=>'mbti_contradiction.'+t);
const overlap=['saju_core.strength','money.earning','career.workstyle','year_2027.change'];
const same=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort());
const flags=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal'];
const ids=(d,k)=>d[k+'TopicIds'];
function basic(d,allowed){
 assert(d,'actual server must expose a safe value disclosure');
 assert.equal(d.independentPaidValueApproved,false);assert.equal(d.topicCount,allowed.length);
 for(const field of flags){const a=ids(d,field);assert(Array.isArray(a),field);assert.equal(new Set(a).size,a.length);assert.equal(d[field+'TopicCount'],a.length);assert(a.every(id=>allowed.includes(id)));}
 assert(!/natal\.|annual\.stem|facts\.|person\.mbti|[\u3400-\u9fff]/.test(JSON.stringify(d)),'no internal provenance or manuscript in public sidecar');
}
function candidates(input){
 const r=coverage.calculate(input);assert.equal(r.status,'ready');
 const allowed=r.estimate.chapters.flatMap(c=>c.eligibleTopics.map(t=>c.id+'.'+t.id));
 const d=r.valueDisclosure;basic(d,allowed);
 const p=coverage.purchasePreview(r);assert.deepEqual(p.valueDisclosure,d);
 assert(!Object.hasOwn(p,'readingSample'));assert(!Object.hasOwn(p,'interpretivePreviews'));
 return {r,d};
}
(async()=>{
 const current=offers.build(money.INPUT);
 assert.equal(current.inputFingerprint,'ddff0c4dd0b2318a23157ef9a278ca9fc7759b687d977b465f710b4376d68355');
 assert.equal(current.digest,'ff172693512a816c193dd2201d1549774d6e4ebaeeeb6d8b5bc647b8563e995b');
 assert.equal(current.candidateTopicUpperBound,16);assert.equal(current.freeBaselineTopicCount,1);assert.equal(current.additionalTopicCandidateUpperBound,15);
 // Preserve the exact old fingerprint/digest; only the two upper-bound
 // fields change because an unproven MBTI comparison is not sold.
 const {digest,...prior}=current;
 prior.candidateTopicUpperBound++;prior.additionalTopicCandidateUpperBound++;
 assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'672959c1f196cdcae3049490a31ed5a656bac7e00bbb89f6f256640b26f4f615');
 const original=candidates(money.INPUT);same(ids(original.d,'knownPublicSourceOverlap'),overlap);same(ids(original.d,'selfReportedOnly'),mbti);
 same(ids(original.d,'frameworkComparison'),['mbti_contradiction.agreement']);
 assert(original.r.estimate.chapters.find(c=>c.id==='mbti_contradiction').excludedTopics.some(t=>t.id==='difference'&&t.reason===require('./report-native-mbti-difference-omission').REASON));
 assert(!original.r.notice.includes('추가 풀이 후보는 최대 16개'));
 const unknown=candidates({...money.INPUT,mbti:'모름'});same(ids(unknown.d,'selfReportedOnly'),[]);same(ids(unknown.d,'frameworkComparison'),[]);
 for(const input of [{...money.INPUT,unknownBirthTime:true,birthTime:'12:00'},{...money.INPUT,birthDate:'2014-10-15'}]){
  const r=candidates(input);assert.equal(r.r.interpretivePreviews.length,0);
  same(ids(r.d,'knownPublicSourceOverlap'),['saju_core.strength','year_2027.change']);
 }
 const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./report-validator'),'utf8'),sandbox);
 const validate=sandbox.window.REPORT_VALIDATOR.validate;
 for(const [name,count,standalone] of [['money',12,['energy','planning']],['money90',13,['energy','planning']],['money94entp',14,['energy','planning','information','judgment']]]){
  const mod=require('./qa-authored-'+name+'-full-rehearsal');const a=await mod.rehearse();
  assert.equal(a.actualModelCalls,0);assert.equal(a.merchantCalls,0);assert.equal(a.result.status,'ready');
  const report=a.result.report,contract=report.meta.deliveryContract;
  assert.equal(contract.actualTopicCount,count);
  const allowed=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));const d=contract.valueDisclosure;
  basic(d,allowed);same(ids(d,'knownPublicSourceOverlap'),overlap);same(ids(d,'selfReportedOnly'),standalone.map(t=>'mbti_contradiction.'+t));same(ids(d,'frameworkComparison'),['mbti_contradiction.agreement']);
  if(name==='money90')assert(ids(d,'annualPairAlreadyNatal').includes('year_2027_relationship.change'));
  if(name==='money94entp')assert(ids(d,'annualRoleAlreadyNatal').includes('year_2027_money.change'));
  assert.equal(validate(report).structuralPass,true);
  const historic=structuredClone(report);delete historic.meta.deliveryContract.valueDisclosure;assert.equal(validate(historic).structuralPass,true);
  const mutations=[d=>{d.independentPaidValueApproved=true},d=>{d.selfReportedOnlyTopicIds.push(d.selfReportedOnlyTopicIds[0]);},d=>{d.knownPublicSourceOverlapTopicIds.push('natal.month.stem')},d=>{d.frameworkComparisonTopicIds.push('mbti_contradiction.difference')},d=>{d.knownPublicSourceOverlapTopicCount++},d=>{d.topicCount--},d=>{d.scope='candidate'},d=>{d.rawSource='natal.month.stem'}];
  for(const mutate of mutations){const bad=structuredClone(report);mutate(bad.meta.deliveryContract.valueDisclosure);assert.equal(validate(bad).structuralPass,false,'tampered receipt must fail')}
 }
 console.log('PASS independent actual coverage: 4 overlap, MBTI flags, unknown/minor/unknown-time, 3 normal authored mocks, tamper/legacy and exact original offer digest; no actual calls');
})().catch(e=>{console.error(e);process.exitCode=1});
