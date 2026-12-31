'use strict';
// Next-cycle display-only proposal. No tracked edits, provider or sale.
// Actual ordinary full normal compiler/decoder source proofs precede exact
// snapshot reader h3. The generic chapter name and navigation stay intact.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),eq=require('node:util').isDeepStrictEqual,hash=x=>require('crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const base=__dirname+'/',req=require,W=req('./report-generation-request'),D=req('./report-response-decoder'),L=req('./report-source-ledger');
const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const fields=['id','title','keyJudgment','mood','bodyTopics','bodyLabels','body','evidence'];
const metadata=r=>Object.fromEntries(['chart','targetYear','mbti','readerDecision','deliveryContract'].map(k=>[k,r.meta[k]]));
function runtime(reg,patched,registryOnly=false){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const doc={body:{classList:{add(){}}},getElementById(){return null}},ctx={window,document:doc,console,requestAnimationFrame:f=>f()};
 for(const f of files){
  let code=fs.readFileSync(base+f,'utf8');
  if(!patched&&f==='report-readable-export.js'){
   // Verify that omitting only the reviewed new subtitle branch returns
   // the exact prior UI/export. The native MBTI title path stays active.
   const line=`return matched?'<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">'+esc(matched.title)+'</h3>':'';`;
   assert.equal(code.split(line).length,2);code=code.replace(line,"return '';");
  }
  if(registryOnly&&f==='report-readable-export.js'){
   // Isolate the older registry proof, not the actual visible projection.
   const line=`if(workstyle)return '<h3 class="report-chapter-subtitle">'+esc(workstyle.subtitle)+'</h3>';`;
   assert.equal(code.split(line).length,2);code=code.replace(line,'');
  }
  vm.runInNewContext(code,ctx,{filename:f});
 }
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 function render(r){
  const raw=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);
  assert(gate.pass&&gate.structuralPass&&!gate.customerSaleApproved);const exportHtml=window.REPORT_READER_EXPORT.build(r);assert.equal(JSON.stringify(r),raw);
  return {live:target.innerHTML,exportHtml,gate};
 }
 return {render,reader:window.REPORT_READER_EXPORT};
}
async function full(name){
 const old=D.decode,captured=[];let run;
 D.decode=function(raw,q){
  const decoded=old(raw,q);if(q.stage==='body'){
   const compiled=W.compile(q);
   for(const [id,ch] of Object.entries(compiled.task.chapters||{})){
    const h=ch.sourceOwnedNativeChapterHeader??ch.sourceOwnedNativeAnnualHeader??(name==='money94entp'&&id==='relationship'&&q.paidNativeRelationshipPairReader===true&&q.paidNativeRelationshipExpressionReader===true?req('./report-native-relationship-pair').effectiveHeader(q,ch,compiled.source):null);
    if(h)captured.push({id,q:structuredClone(q),compiled:structuredClone(compiled),raw:structuredClone(raw),decoded:structuredClone(decoded),header:structuredClone(h)});
   }
  }return decoded;
 };
 try{run=name==='isfp-kst'?await req('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await req('./qa-authored-'+name+'-full-rehearsal').rehearse();}
 finally{D.decode=old;}
 assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls??run.network,0);assert.equal(run.merchantCalls??0,0);
 return {report:run.result.report,captured};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));const all=[],reg=[],domainSuppressed=[];
 for(const name of ['money','money00','money64','money90','money94entp','pressure','work62','stress86','isfp-kst']){
  const f=await full(name);all.push({name,...f});
  for(const x of f.captured){
   const {id,q,compiled,raw,decoded,header}=x,ch=compiled.task.chapters[id],topic=header.anchor;
   if(id==='relationship'){
    assert.deepEqual(W.compile(q),compiled);assert.deepEqual(D.decode(raw,q),decoded);
    const s=f.report.sections.find(s=>s.id===id);assert.equal(s.title,header.title);assert.equal(s.keyJudgment,header.keyJudgment);
    assert.equal(header.title,'함께 정한 약속과 서로 전할 말');
    for(const [topic,key] of [['closeness','sourceOwnedNativeRelationshipPairReader'],['expression','sourceOwnedNativeRelationshipExpressionReader']]){
     const i=s.bodyTopics.indexOf(topic),proof=ch.topics[topic][key];assert(i>=0&&proof);assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);assert.deepEqual(L.usedPaths(s,topic),proof.sourceRefs);
     assert(s.evidence[i].includes(proof.interpretation)&&s.evidence[i].includes(proof.condition)&&s.evidence[i].includes(proof.limit));
    }
    reg.push({name,id,meta:metadata(f.report),ids:f.report.sections.map(s=>s.id),section:Object.fromEntries(fields.map(k=>[k,s[k]])),title:header.title,proof:header});continue;
   }
   const helper=req(id==='career'?'./report-native-career-header':'./report-native-annual-header');
   const actual=helper.build(q,ch,compiled.source,id);assert.deepEqual(actual,header);assert.deepEqual(W.compile(q),compiled);assert.deepEqual(D.decode(raw,q),decoded);
   assert.deepEqual(helper.effective(q,ch,compiled.source,id),{title:header.title,keyJudgment:header.keyJudgment});
   helper.assertSection(q,compiled,decoded.sections,id);
   const s=f.report.sections.find(s=>s.id===id),i=s.bodyTopics.indexOf(topic);assert(i>=0);
   assert.equal(s.title,header.title);assert.equal(s.keyJudgment,header.keyJudgment);assert.deepEqual(s,req('./report-native-fixed-reader').adapt(q,decoded).result.sections.find(s=>s.id===id));
   assert.deepEqual(L.usedPaths(s,topic),header.sourceRefs);
   const proof=id==='career'?ch.topics[topic].sourceOwnedNativeWorkstyleReader:id==='year_2027'?ch.topics[topic].sourceOwnedNativeAnnualChangeReader:ch.topics[topic].sourceOwnedNativeAnnualDomainReader;
   assert.equal(s.body[i],proof.text);assert.equal(s.bodyLabels[i],proof.label);
   assert(s.evidence[i].includes(proof.interpretation)&&s.evidence[i].includes(proof.condition)&&s.evidence[i].includes(proof.limit));
   if(header.priorHeader?.title===header.title){domainSuppressed.push({name,id,title:header.title,reason:'old generic title unchanged; keyJudgment already visible'});continue;}
   assert(!/[\p{Script=Han}]|겉글자|안쪽 글자|전통 분류|상세 분석/u.test(header.title));
   assert(!header.title.includes('<')&&!header.title.includes('>'));
   const r={name,id,meta:metadata(f.report),ids:f.report.sections.map(s=>s.id),section:Object.fromEntries(fields.map(k=>[k,s[k]])),title:header.title,proof:header};
   if(!reg.some(old=>eq(old.meta,r.meta)&&eq(old.section,r.section)))reg.push(r);
  }
 }
 const old=runtime(reg,false,true),next=runtime(reg,true,true),visible=runtime(reg,true),visibleBase=runtime(reg,false),overrides=[],strip=s=>s.replace(/<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">[^<]*<\/h3>/g,''),marker=/class="report-chapter-subtitle report-reviewed-chapter-subtitle"/g;
 let positives=0,negatives=0,actualProfiles=0;const output=[];
 for(const f of all){
  const r=f.report,raw=JSON.stringify(r),a=old.render(r),b=next.render(r);
  assert.equal(strip(b.live),a.live,f.name+' unrelated live HTML changed');assert.equal(strip(b.exportHtml),a.exportHtml,f.name+' unrelated offline HTML changed');
  const relevant=reg.filter(x=>eq(x.meta,metadata(r))&&eq(x.ids,r.sections.map(s=>s.id))&&r.sections.some(s=>fields.every(k=>eq(s[k],x.section[k]))));
  const actual=visible.render(r),actualBase=visibleBase.render(r),replaced=[];
  assert.equal(strip(actual.live),actualBase.live,f.name+' current unrelated live HTML changed');
  assert.equal(strip(actual.exportHtml),actualBase.exportHtml,f.name+' current unrelated offline HTML changed');
  for(const x of relevant){
   const s=r.sections.find(s=>s.id===x.id),workstyle=visible.reader.careerWorkstyleProjection(s,r,actual.gate);
   if(workstyle){
    const approved={work62:'새 방법을 검토할 때',stress86:'기존 지침을 바꾸기 전에'}[f.name];
    assert.equal(x.id,'career');assert(approved);assert.equal(workstyle.subtitle,approved);
    const html='<h3 class="report-chapter-subtitle">'+approved+'</h3>';
    assert.equal(visible.reader.verifiedChapterSubtitle(s,r,actual.gate),html);
    assert(actual.live.includes(html)&&actual.exportHtml.includes(html));
    replaced.push(x.id);overrides.push(f.name+':'+x.id);
   }else assert.equal(visible.reader.verifiedChapterSubtitle(s,r,actual.gate),next.reader.verifiedChapterSubtitle(s,r,b.gate));
  }
  assert.equal([...actual.live.matchAll(marker)].length,relevant.length-replaced.length);
  assert.equal([...actual.exportHtml.matchAll(marker)].length,relevant.length-replaced.length);
  assert.equal([...b.live.matchAll(marker)].length,relevant.length);assert.equal([...b.exportHtml.matchAll(marker)].length,relevant.length);
  if(relevant.length)actualProfiles++;
  for(const x of relevant){
   const s=r.sections.find(s=>s.id===x.id),expected='<h3 class="report-chapter-subtitle report-reviewed-chapter-subtitle">'+x.title+'</h3>';
   assert.equal(next.reader.verifiedChapterSubtitle(s,r,b.gate),expected);
   assert(b.live.includes(expected)&&b.exportHtml.includes(expected));positives++;
   for(const mutate of [
    p=>p.meta.chart.day='甲子',p=>p.meta.chart.extra='x',p=>p.meta.targetYear=2028,p=>p.meta.mbti='INTJ',p=>p.meta.readerDecision='다른 질문',p=>p.meta.deliveryContract.actualTopicCount++,
    p=>p.sections.reverse(),(p,s)=>s.title+='!',(p,s)=>s.title='<img src=x onerror=alert(1)>',(p,s)=>s.keyJudgment+='!',(p,s)=>s.mood='invalid',(p,s)=>s.body[0]+='!',(p,s)=>s.bodyLabels[0]+='!',(p,s)=>s.evidence[0]+='!',(p,s)=>s.bodyTopics.reverse(),(p,s)=>{s.bodyTopics.push('extra');s.body.push('조작');s.bodyLabels.push('조작');s.evidence.push('조작');}
   ]){const p=structuredClone(r),s=p.sections.find(s=>s.id===x.id);mutate(p,s);if(JSON.stringify(p)===raw)continue;assert.equal(next.reader.verifiedChapterSubtitle(s,p,b.gate),'');negatives++;}
   for(const bad of [null,{pass:false,structuralPass:true,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:false,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:true,scopeVerification:'unverified'}]){
    assert.equal(next.reader.verifiedChapterSubtitle(s,r,bad),'');negatives++;
   }
  }
  assert.equal(JSON.stringify(r),raw);
 }
 assert.deepEqual(overrides.sort(),['stress86:career','work62:career']);
 assert.equal(all.length,9);assert.equal(reg.length,9);assert.equal(positives,9);assert.equal(actualProfiles,6);assert.equal(domainSuppressed.length,5);assert.equal(negatives,175);
 const result={wholeActualProfiles:all.length,actualProfiles,positiveSubtitles:positives,actualCareerOverrides:overrides,registryRows:reg.length,negativeControls:negatives,domainSuppressed,rawImmutable:true,allOtherHtmlByteIdentical:true,actualProviderCalls:0,merchantCalls:0,saleApproved:false,output};
 console.log(JSON.stringify(result));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
