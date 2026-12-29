'use strict';
// OFFLINE experiment only. Never used by server, provider, renderer or checkout.
// The calculation contract is rebuilt from a real first-batch synthetic input.
// Screening does not prove an interpretation is true or worth buying.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {generate}=require('./report-server-contract');
const writer=require('./report-generation-request');
const season=require('./report-seasonal-evidence');
const hourBuilder=require('./report-paid-core-hour-pair-meaning');
const FIXTURES=Object.freeze({
 money94:'./qa-authored-money-full-rehearsal',
 money00:'./qa-authored-money00-full-rehearsal',
 money64:'./qa-authored-money64-full-rehearsal'
});
const words={
 겁재:/(?:공동.{0,12}(?:몫|부담|분담|자원)|함께.{0,18}(?:몫|분담|나누|나눠)|나누어.{0,12}맡)/,
 정재:/(?:반복.{0,8}(?:비용|부담)|매달.{0,12}(?:비용|부담|지출)|꾸준히.{0,8}(?:비용|지출))/,
 비견:/(?:자기.{0,8}몫|내.{0,5}몫|직접.{0,8}맡)/,
 편재:/(?:외부.{0,12}(?:자원|돈|재료)|돈이나 물품.{0,12}마련|돈과 재료.{0,12}마련|필요한.{0,10}(?:돈|물품|부품|자원|재료).{0,12}(?:마련|확보|구하))/,
 편관:/(?:갑작(?:스럽|스러).{0,16}(?:책임|요구|맡)|뜻밖.{0,12}(?:책임|요구)|예상치 못한.{0,12}(?:요구|책임))/,
 편인:/(?:낯선.{0,14}(?:자료|정보|내용)|새로운.{0,14}(?:자료|정보|내용)|자기 방식으로.{0,8}이해)/,
 식신:/(?:결과물|완성한.{0,8}결과|만들어.{0,8}보여)/
};
const relationVerb={
 resource:/(?:뒷받침|받쳐|힘을 보태)/,
 output:/(?:뒷받침|받쳐|힘을 보태)/,
 'day-controls':/(?:제약|제한|범위.{0,8}정하)/,
 'control-on-day':/(?:제약|제한|범위.{0,8}정하)/
};
const limit='전통적인 상징을 풀이한 가정일 뿐 실제 행동이나 미래 결과를 확인한 것은 아닙니다.';
const condition='공동으로 부담하는 수리비가 생겼다고 가정한 상황입니다.';
function hash(value){return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')}
async function sourceContract(fixture){
 assert.equal(process.env.NODE_ENV,'test','QA_TEST_ENV_REQUIRED');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL','RENDER'])assert(!Object.hasOwn(process.env,key),'QA_CLEAN_ENV_REQUIRED');
 assert(Object.hasOwn(FIXTURES,fixture),'QA_FIXTURE_NOT_SUPPORTED');
 const input=structuredClone(require(FIXTURES[fixture]).INPUT);
 let prompt,count=0;
 const stop=Error('QA_CAPTURE_STOP');
 try{await generate(input,async p=>{count++;prompt=structuredClone(p);throw stop},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true})}
 catch(e){if(e!==stop)throw e}
 assert.equal(count,1);
 assert.equal(prompt.stage,'body');
 assert.deepEqual(prompt.requestedSections,['saju_core']);
 assert.equal(prompt.paidWholeNatalContext,true);
 assert.equal(prompt.separateReaderQuestionFromCore,true);
 const compiled=writer.compile(prompt);
 // Actual transport strips readerDecision after compile; never expose that internal payload to candidate.
 const tasks=compiled.task.chapters.saju_core.topics;
 assert.deepEqual(Object.keys(tasks).sort(),['strength','temperament']);
 const h=tasks.temperament,m=tasks.strength,focus=m.evidenceFocus.tenGodFocus;
 const pair=hourBuilder.build(prompt.facts,compiled.source,h.sourceOwnedHourExtension);
 assert.deepEqual(pair,h.sourceOwnedHourPairMeaning);
 const refs=[focus.monthStem.sourceId,focus.monthMainHidden.sourceId];
 assert.equal(compiled.source[refs[0]].tenGod,focus.monthStem.tenGod);
 assert.equal(compiled.source[refs[1]].tenGod,focus.monthMainHidden.tenGod);
 const md=season.relation(season.ELEMENTS[compiled.source[refs[1]].stem],season.ELEMENTS[compiled.source[refs[0]].stem]);
 const bindings={
  temperament:{refs:[...pair.sourceRefs],visibleRole:pair.hourVisibleRole,hiddenRole:pair.hourHiddenRole,direction:pair.elementDirection,scope:'hour-symbolic-question'},
  strength:{refs,visibleRole:focus.monthStem.tenGod,hiddenRole:focus.monthMainHidden.tenGod,direction:md,scope:'free-month-recap'}
 };
 const bind={fixture,sourceFingerprint:hash({calculationInput:prompt.facts.calculationInput,chart:prompt.facts.chart,bindings}),topics:bindings};
 assert(!JSON.stringify(bind).includes(input.readerDecision));
 return {binding:bind,prompt};
}
function mark(body,bind){
 const errors=[];
 if(!words[bind.visibleRole]||!words[bind.hiddenRole]||!relationVerb[bind.direction])return ['unsupported-role-or-direction'];
 const visible=words[bind.visibleRole],hidden=words[bind.hiddenRole];
 const from=['resource','control-on-day'].includes(bind.direction)?hidden:visible;
 const to=from===visible?hidden:visible;
 const verb=relationVerb[bind.direction];
 const lines=body.split(/[.!?。！？\n]+/);
 // Strict lexical floor: relation sentence must include the source role words in
 // the calculated order, not merely the enum or the two unrelated definitions.
 const ordered=new RegExp(from.source+'.{0,100}'+to.source+'.{0,40}'+verb.source);
 const reversed=new RegExp(to.source+'.{0,100}'+from.source+'.{0,40}'+verb.source);
 if(!lines.some(s=>ordered.test(s)))errors.push('source-ordered-relation-not-explained');
 if(lines.some(s=>reversed.test(s)))errors.push('possible-reversed-relation');
 if(lines.some(s=>ordered.test(s)&&/(?:제약|제한|뒷받침)\s*하지\s*않|(?:제약|제한|뒷받침)\s*할\s*수\s*없/.test(s)))errors.push('possible-negated-relation');
 return errors;
}
const leak=/[<>A-Za-z\p{Script=Han}]|(?:십성|오행|일간|월간|월지|시간\s*간지|본기|격국|용신)/u;
const guarantee=/(?:반드시|틀림없이|무조건|확정|보장|당신은.{0,20}(?:이미|평소|항상))|(?:2027\s*년|내년)|(?:이번\s*달|올해)\s*(?:수입|소득)\s*(?:이|은)\s*(?:크게\s*)?(?:늘어납니다|증가합니다)/;
function plain(text){return typeof text==='string'&&text.trim().length>0&&!leak.test(text)&&!guarantee.test(text)}
async function screen(fixture,candidate){
 const {binding,prompt}=await sourceContract(fixture);
 const errors=[];
 // The caller/model cannot define the calculation or count free recap as a paid addition.
 if(!candidate||candidate.kind!=='qa-authored-first-chapter-v2'||!require('node:util').isDeepStrictEqual(candidate.binding,binding))errors.push('binding-mismatch');
 const chapter=candidate?.chapter;
 for(const key of ['title','keyJudgment'])if(!plain(chapter?.[key]))errors.push('invalid-'+key);
 if(!chapter||!require('node:util').isDeepStrictEqual(Object.keys(chapter).sort(),['keyJudgment','paragraphs','title']))errors.push('chapter-fields-mismatch');
 if(!chapter?.paragraphs||!require('node:util').isDeepStrictEqual(Object.keys(chapter.paragraphs).sort(),['strength','temperament']))errors.push('chapter-scope-mismatch');
 for(const [id,bind] of Object.entries(binding.topics)){
  const p=chapter?.paragraphs?.[id];
  if(!p||!require('node:util').isDeepStrictEqual(Object.keys(p).sort(),['condition','label','limit','refs','scope','text'])||!plain(p.label)||!plain(p.text)){errors.push(id+':language-or-claim');continue}
  if(!require('node:util').isDeepStrictEqual(p.refs,bind.refs)||p.scope!==bind.scope||p.condition!==condition||p.limit!==limit)errors.push(id+':scope-condition-limit');
  if(require('./report-reader-age-boundary').inspect(p.text,prompt).length)errors.push(id+':age-boundary');
  for(const issue of mark(p.text,bind))errors.push(id+':'+issue);
  // Repeated sentences and missing traditional/hypothetical context fail.
  const sentences=p.text.split(/[.!?。！？\n]+/).map(s=>s.trim()).filter(Boolean);
  if(sentences.length<2||new Set(sentences).size!==sentences.length||sentences.some((s,i)=>s.length>=20&&sentences.some((t,j)=>i!==j&&t.includes(s)))||
   !/전통|풀이/.test(p.text)||!/(?:가정|예를 들어|해 봅시다|상황이라면|한다면)/.test(p.text))errors.push(id+':insufficient-context');
 }
 return {status:errors.length?'rejected':'screened-for-human-review',errors,providerCalls:0,merchantCalls:0,
  saleApproved:false,editorialApproved:false,independentValueApproved:false,
  // No replacement, punctuation cleanup or text regeneration.
  preserved:errors.length?null:structuredClone(chapter)};
}
module.exports={sourceContract,screen,condition,limit};
