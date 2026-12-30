'use strict';
// Exact display-only editorial trial; no production source edits.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=__dirname+'/',R=x=>require(dir+x);
const W=R('report-generation-request'),F=R('report-facts-node'),G=R('report-analysis-guidance'),D=R('report-response-decoder'),O=R('report-native-mbti-difference-omission'),V=R('report-native-mbti-header-view'),L=R('report-source-ledger'),wire=R('report-wire'),schema=R('report-schema.json');
const NOTICE='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
const ID='mbti_contradiction',labels={
 S:['확인한 사실부터 보기','새 정보를 받아들일 때 구체적인 사실과 직접 경험부터 살피는 방식을 선호한다는 뜻입니다. 자료에 적힌 내용과 아직 확인하지 못한 부분을 나눠 두면 무엇을 더 알아야 하는지 분명해집니다. 실제 기억력이나 정보 판단의 정확성을 평가한 것은 아닙니다.'],
 N:['정보 사이의 연결 살피기','새 정보를 받아들일 때 서로 어떻게 연결되고 어떤 가능성이 있는지를 먼저 떠올리는 방식을 선호한다는 뜻입니다. 여러 가능성을 생각하더라도 확인된 정보와 아직 가정인 부분을 나눠 볼 수 있습니다. 실제 창의력이나 판단의 정확성을 측정한 것은 아닙니다.'],
 T:['같은 기준으로 선택하기','선택할 때 앞뒤가 맞는지, 같은 기준으로 비교할 수 있는지를 먼저 살피는 방식을 선호한다는 뜻입니다. 상황이 다르면 어느 경우에 예외를 둘 수 있는지도 따져볼 수 있습니다. 실제 지능이나 공감 능력, 판단의 우열을 평가한 것은 아닙니다.'],
 F:['중요한 가치와 다른 사람의 입장','선택할 때 자신이 중요하게 여기는 가치와 다른 사람에게 미칠 영향을 먼저 살피는 방식을 선호한다는 뜻입니다. 선택의 영향을 받는 사람이 있다면 그 입장을 함께 고려하는 기준입니다. 실제 친절함이나 공감 능력, 논리적 판단 능력을 평가한 것은 아닙니다.'],
 I:['혼자 생각을 정리할 시간','다른 사람과 이야기하기 전에 혼자 생각을 정리하는 편이 편안하다는 뜻입니다. 의견을 말하기 전에 궁금한 점을 적어 두는 것도 한 방법이겠지요. 말수가 적거나 사람을 사귀기 어렵다는 뜻은 아닙니다.'],
 E:['이야기를 나누며 생각 정리하기','다른 사람과 대화하거나 같이 활동하면서 생각을 정리하는 편을 선호한다는 뜻입니다. 대화 중 새 질문이나 관점을 발견할 수도 있습니다. 실제 말수나 사회성을 평가한 것은 아닙니다.'],
 J:['일정을 미리 정해 두기','결정할 일을 먼저 정하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다. 마감이 있는 일과 미리 정하기 어려운 일을 구별해 두면 상황이 달라져도 계획을 조정할 수 있습니다. 실제 성실함이나 마감 준수 여부를 평가한 것은 아닙니다.'],
 P:['새 상황에 맞춰 바꿀 여유','새로운 정보가 들어올 때 계획을 바꿀 여지를 남겨 두는 쪽을 선호한다는 뜻입니다. 바꿀 수 있는 일정과 기다리면 선택할 기회가 사라지는 일을 나눠 생각할 수 있습니다. 일을 미루거나 마감을 어기는 사람이라는 뜻은 아닙니다.']
};
const topicIndex={information:1,judgment:2,energy:0,planning:3};
function runtime(next){
 const window={document:{},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}},ctx={window,document,console,Set,requestAnimationFrame:fn=>fn()};
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js']){
  let src=fs.readFileSync(dir+file,'utf8');
  if(file==='report-readable-export.js'&&!next){
   const marker='function mbtiReaderProjections(section,report){';A.equal(src.split(marker).length,2);
   src=src.replace(marker,marker+'return legacyDimensionProjections(section,report);');
  }
  vm.runInNewContext(src,ctx,{filename:file});
 }
 return {reader:window.REPORT_READER_EXPORT,render:r=>{const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},snap=JSON.stringify(r);A.equal(window.REPORT_RENDERER.render(r,target).pass,true);const html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return [target.innerHTML,html];}};
}
function actualDirect(type,rep,rt){
 // Actual calculated packet; canonical schema and decoder full MBTI chapter.
 const p=F.build({...rep,mbti:type},2027),q={stage:'body',facts:p,requestedSections:[ID],paidNativeMbtiDimensions:true,paidNativeMbtiComparisonReader:true,paidNativeMbtiDifferenceOmission:true,analysisGuidance:{...G.forRequest([ID],type),editorialBlueprint:O.ordinaryPlan(p,G.preflight(p))}},c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));
 A.deepEqual(R('report-provider-preflight').inspect(q,c,s),[]);
 const ch=s.properties.chapters.properties[ID].properties,items=ch.paragraphs.properties,paragraphs={};
 for(const [key,entry] of Object.entries(items)){
  if(key==='difference'){paragraphs[key]=null;continue;}
  const pr=(entry.anyOf?.find(x=>x.type==='object')||entry).properties,b=pr.basis.properties;
  if(!pr.text.enum){paragraphs[key]=null;continue;}
  paragraphs[key]={label:pr.label.enum[0],text:pr.text.enum[0],basis:{refs:key==='agreement'?['person.mbti','natal.month.stem']:['person.mbti'],interpretation:b.interpretation.enum[0],condition:b.condition.enum[0],limit:b.limit.enum[0]}};
 }
 const raw={chapters:{[ID]:{title:ch.title.enum[0],keyJudgment:ch.keyJudgment.enum[0],mood:'reflective',paragraphs}},cover:null,finalJudgment:null},out=D.decode(raw,q),sec=out.sections[0],topics=sec.bodyTopics;
 // Minimal synthetic receipt for one decoded canonical chapter, NOT actual
 // whole paid delivery. The ordinary full artifacts below verify it separately.
 const report={meta:{chart:p.chart,mbti:type,targetYear:2027,deliveryContract:{kind:'verified-adaptive-delivery-v1',saleApproved:false,actualTopicCount:topics.length,chapters:[{id:ID,anchorTopic:'agreement',allowedTopicIds:['agreement','information','judgment','energy','planning'],deliveredTopicIds:topics}],valueDisclosure:{independentPaidValueApproved:false,frameworkComparisonTopicIds:[ID+'.agreement'],topicCount:topics.length}}},sections:[sec]};
 A(V.verified(sec,report));const rows=rt.reader.mbtiReaderProjections(sec,report);
 A.equal(rows.length,4);for(const [i,x] of rows.entries()){const key=sec.bodyTopics[x.index],letter=type[topicIndex[key]];A.equal(x.label,labels[letter][0]);A.equal(x.text,(i===0?NOTICE+'\n\n':'')+labels[letter][1]);A.deepEqual(L.usedPaths(sec,key),['person.mbti']);}
 return {type,report};
}
(async()=>{
 const old=runtime(false),fresh=runtime(true),types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(j=>e+s+t+j))));
 let direct=0,directNeg=0;const samples=[];
 for(const type of types){
  const v=actualDirect(type,R('qa-authored-money94entp-full-rehearsal').INPUT,fresh);samples.push({type,rows:Array.from(fresh.reader.mbtiReaderProjections(v.report.sections[0],v.report))});direct++;
  for(const mutate of [(r,s)=>s.body[1]+='!',(r,s)=>s.bodyLabels[1]+='!',(r,s)=>s.evidence[1]+='!',(r,s)=>s.evidence[1]=s.evidence[1].replace('person.mbti','natal.month.stem'),(r,s)=>r.meta.mbti='xxxx']){
   const r=structuredClone(v.report),s=r.sections[0];mutate(r,s);const rows=fresh.reader.mbtiReaderProjections(s,r);A(!rows.some(x=>x.index===1));directNeg++;
  }
 }
 const outcomes=[];let projected=0,legacyUnchanged=0,groupedNeg=0;
 for(const name of ['money','money00','money64','money90','money94entp','pressure','stress86','work62','moneyKst']){
  const a=name==='moneyKst'?await R('qa-normal-domain-kst-rehearsal').run(false,true,false,[]):await R('qa-authored-'+name+'-full-rehearsal').rehearse(),r=a.result.report,s=r.sections.find(x=>x.id===ID),snap=JSON.stringify(r),before=old.render(r),after=fresh.render(r),p=old.reader.mbtiReaderProjections(s,r),q=fresh.reader.mbtiReaderProjections(s,r);
  A.equal(a.result.status,'ready');if(name==='moneyKst'){A.equal(a.network,0);A.equal(r.meta.deliveryContract.actualTopicCount,14);A.equal(s.bodyTopics.length,5);A.equal(r.meta.mbti,'ISFP');}else{A.equal(a.actualModelCalls,0);A.equal(a.merchantCalls,0);}
  if(name==='pressure'){A.deepEqual(before,after);legacyUnchanged++;}
  else{
   const idx=r.sections.indexOf(s)+1,patterns=[/<section class="section detail-section tone-mbti" id="detail-mbti_contradiction"[\s\S]*?<\/section>/,new RegExp('<article id="part-'+idx+'">[\\s\\S]*?</article>')];
   for(let i=0;i<2;i++){A.equal(before[i].replace(patterns[i],'__MBTI__'),after[i].replace(patterns[i],'__MBTI__'));for(const row of q)A(after[i].includes(fresh.reader.readerParagraphHtml(row.text,row.label,true)));A.equal(after[i].split(NOTICE).length-1,1);}
   if(name!=='stress86')A.equal(q.length,p.length);else {
    A.equal(q.length,2);
    for(const mutate of [(r,s)=>r.meta.chart.hour='甲子',(r,s)=>r.meta.mbti='INFP',(r,s)=>r.meta.readerDecision='다른 고민',(r,s)=>r.meta.targetYear=2026,(r,s)=>s.title+='!',(r,s)=>s.body[1]+='!',(r,s)=>s.bodyLabels[1]+='!',(r,s)=>s.evidence[1]+='!',(r,s)=>s.evidence[1]=s.evidence[1].replace('person.mbti','natal.month.stem'),(r,s)=>r.meta.deliveryContract.saleApproved=true,(r,s)=>r.sections.find(x=>x.id==='stress').body[0]+='!',(r,s)=>r.meta.deliveryContract.chapters.find(x=>x.id===ID).deliveredTopicIds.reverse()]){
      const z=structuredClone(r),y=z.sections.find(x=>x.id===ID);mutate(z,y);A.equal(fresh.reader.mbtiReaderProjections(y,z).length,0);groupedNeg++;
    }
   }
   const context=old.reader.mbtiMoneyContextProjection(s,r,{pass:true,structuralPass:true,scopeVerification:'verified-delivery-contract'});
   if(context)for(const html of after)A(html.includes(fresh.reader.readerParagraphHtml(context.projection.text,context.projection.label,true)));
   projected+=q.length;
  }
  A.equal(JSON.stringify(r),snap);outcomes.push({name,old:p.length,new:q.length,changed:JSON.stringify(before)!==JSON.stringify(after),topics:s.bodyTopics});
 }
 A.equal(projected,20);A.equal(legacyUnchanged,1);A.equal(groupedNeg,12);
 console.log(JSON.stringify({direct,directNeg,projected,legacyUnchanged,groupedNeg,outcomes,actualModelCalls:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
