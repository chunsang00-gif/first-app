'use strict';
// Independent actual normal full reader verification. Exact ordinary header
// is sufficient for subtitle only after validated delivery and canonical
// browser source guard; old generic header path and all existing dimension
// projections are unchanged. No payment, provider or sale.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const H=require('./report-native-mbti-header-view'),C=require('./report-native-mbti-reader-copy'),D=require('./report-native-mbti-money-context-view'),Work=require('./report-native-mbti-work-context-view'),Stress=require('./report-native-mbti-grouped-stress-view');
const oldTitle='입력한 성격 유형과 출생 풀이',oldJudgment='직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.';
const coherentLabels={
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
const notice='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
const select=r=>r.sections.find(s=>s.id==='mbti_contradiction');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function assertRawComparisonNotVisible(html,s,r,reader,gate,offline){
 const view=reader.mbtiFreeMonthRepeatProjection(s,r,gate);
 if(!view){assert(!html.includes(s.body[0]));return;}
 assert.equal(view.index,0);assert.equal(view.originalLabel,s.bodyLabels[0]);assert.equal(view.originalText,s.body[0]);
 const raw=s.body[0].split('\n\n').map(esc).join('<br><br>');
 const fold='<details class="mbti-free-month-original"><summary>기존 비교 풀이 원문 보기</summary><div><strong>'+esc(s.bodyLabels[0])+'</strong><br><br>'+raw+'</div></details>';
 assert.equal(html.split(fold).length,2,'exact raw original must be retained once in the closed fold');
 const visible=html.replace(fold,'');assert(!visible.includes(s.body[0])&&!visible.includes(esc(s.body[0]))&&!visible.includes(raw),'raw comparison leaked outside fold');
 const link=offline?'part-'+(view.corePos+1)+'-topic-'+(view.target+1):'topic-saju_core-'+view.target;
 assert(visible.includes('href="#'+link+'" class="mbti-free-month-link"')&&visible.includes('id="'+link+'"'),'verified free recap link must resolve');
 assert((offline?html:fs.readFileSync('index.html','utf8')).includes('@media print{details.mbti-free-month-original::details-content{content-visibility:visible!important;display:block!important;'));
}

const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
function runtime(coherent=true){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of files){let source=fs.readFileSync(f,'utf8');if(!coherent&&f==='report-readable-export.js'){const marker='function mbtiReaderProjections(section,report){';assert.equal(source.split(marker).length,2);source=source.replace(marker,marker+'return legacyDimensionProjections(section,report);');}vm.runInNewContext(source,ctx,{filename:f});}
 assert(window.REPORT_NATIVE_MBTI_READER_COPY&&window.REPORT_NATIVE_MBTI_HEADER_VIEW);
 function render(r){const raw=JSON.stringify(r);freeze(r);const gate=window.REPORT_RENDERER.render(r,target),html=window.REPORT_READER_EXPORT.build(r);assert(gate.pass&&gate.structuralPass&&!gate.customerSaleApproved);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(JSON.stringify(r),raw);return {gate,live:target.innerHTML,html};}
 return {reader:window.REPORT_READER_EXPORT,render,guard:window.REPORT_NATIVE_MBTI_HEADER_VIEW};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));
 const {reader,render,guard}=runtime(),legacyReader=runtime(false).reader,results=[];let all=0,newRows=0,oldRows=0,neg=0;
 for(const name of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){
  const r0=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=r0.result.report,s=select(r),expected=!['pressure','stress86'].includes(name);
  assert.equal(r0.result.status,'ready');assert.equal(r0.actualModelCalls,0);assert.equal(r0.merchantCalls,0);assert.equal(r0.saleApproved,false);
  assert.equal(H.verified(s,r),expected);assert.equal(guard.verified(s,r),expected);
  const baseline=structuredClone(r),legacy=select(baseline);legacy.title=oldTitle;legacy.keyJudgment=oldJudgment;
  const previous=legacyReader.mbtiReaderProjections(legacy,baseline),now=reader.mbtiReaderProjections(s,r);
  if(name==='pressure')assert.equal(JSON.stringify(now),JSON.stringify(previous),name+' legacy dimension projections changed');
  else{
   if(name==='stress86'){assert.equal(previous.length,0);assert.equal(now.length,2);}else assert.deepEqual(Array.from(now,x=>x.index),Array.from(previous,x=>x.index));
   for(const [i,row] of now.entries()){
    const topic=s.bodyTopics[row.index],letter=r.meta.mbti[topicIndex[topic]],approved=coherentLabels[letter];
    assert.equal(row.label,approved[0]);assert.equal(row.text,(i===0?notice+'\n\n':'')+approved[1]);
   }
   assert.equal(now.map(x=>x.text).join('').split(notice).length-1,1);
  }
  const raw=JSON.stringify(r),out=render(r);assert.equal(JSON.stringify(r),raw);
  const d=D.project(s,r),work=Work.project(s,r),stress=Stress.project(s,r),context=d||work||stress;
  assert.equal(Boolean(d),['money','money94entp'].includes(name),name+' exact money eligibility');
  assert.equal(Boolean(work),name==='work62');assert.equal(Boolean(stress),name==='stress86');
  if(d){assert.equal(d.title,'함께 쓰는 돈이라면 누구와 상의할까');assert.equal(d.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');}
  if(work)assert.equal(work.title,'새 기술을 배우려는데 뜻밖의 일이 생긴다면');
  if(stress){assert.equal(stress.title,oldTitle);assert.equal(stress.keyJudgment,oldJudgment);}
  // The raw canonical native header remains checked below. Exactly the
  // three independently reviewed money-scope source families now get a
  // different visible reader heading; contextual views retain precedence.
  const family=reader.nativeMbtiRoleFamilyProjection(s,r,out.gate),familyTitle={money00:'처음 보는 안내를 이해할 때',money64:'함께하기로 했다면 무엇을 준비할까',money90:'뜻밖의 부탁을 받았을 때'}[name];
  assert.equal(Boolean(family),!!familyTitle);if(family){assert.equal(family.index,0);assert.equal(family.subtitle,familyTitle);assert(!context);}
  const header='<h3 class="report-chapter-subtitle">'+(context?.title||familyTitle||s.title)+'</h3>',subtitle=reader.verifiedChapterSubtitle(s,r,out.gate);
  assert.equal(subtitle,expected?header:'');for(const x of [out.live,out.html]){
   assert.equal(x.includes(header),expected);assert(x.includes('<h2>사주와 MBTI</h2>'));
   assert.equal(x.split(notice).length-1,name==='pressure'?0:1);
   for(const b of now)assert(x.includes(reader.readerParagraphHtml(b.text,b.label,true)),name+' projection not actually rendered');
   if(family){assert(x.includes(family.keyJudgment));assert(x.includes(reader.readerParagraphHtml(family.text,family.label,true)));assertRawComparisonNotVisible(x,s,r,reader,out.gate,x===out.html);assert(!x.includes('<h3 class="report-chapter-subtitle">'+s.title+'</h3>'));}
   if(context){
    assert(x.includes(context.keyJudgment));assert(x.includes(reader.readerParagraphHtml(context.projection.text,context.projection.label,true)));
    assertRawComparisonNotVisible(x,s,r,reader,out.gate,x===out.html);
   }
  }
  if(expected)assert.deepEqual(r.meta.deliveryContract.chapters.find(c=>c.id===s.id).allowedTopicIds,['agreement','information','judgment','energy','planning']);
  if(expected){
   const role=H.chartRole(r.meta.chart.day[0],r.meta.chart.month[0]);assert.deepEqual({title:s.title,keyJudgment:s.keyJudgment},C.headerFor(r.meta.mbti,role));
   for(const edit of [
    (p,x)=>x.title+='!',(p,x)=>x.keyJudgment+='!',(p,x)=>x.evidence[0]+='!',(p,x)=>x.body[0]+='!',(p,x)=>x.bodyLabels[0]+='!',
    (p,x)=>p.meta.chart.day=p.meta.chart.day[0]==='甲'?'乙丑':'甲子',(p,x)=>p.meta.mbti='INTJ',(p,x)=>p.meta.targetYear=2028,
    (p,x)=>p.meta.deliveryContract.chapters.find(c=>c.id===x.id).allowedTopicIds.push('difference'),
    (p,x)=>p.meta.deliveryContract.actualTopicCount++,(p,x)=>p.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds.push('mbti_contradiction.difference')
   ]){const p=structuredClone(r),x=select(p);edit(p,x);assert.equal(reader.mbtiReaderProjections(x,p).length,0);assert.equal(reader.verifiedChapterSubtitle(x,p,out.gate),'');neg++;}
   for(const gate of [null,{pass:false,structuralPass:true,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:false,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:true,scopeVerification:'unverified'}]){assert.equal(reader.verifiedChapterSubtitle(s,r,gate),'');neg++;}
   newRows+=now.length;
  }else oldRows+=now.length;
  all+=now.length;results.push({name,nativeHeader:expected,projected:now.length});
 }
 assert.equal(all,18);assert.equal(newRows,14);assert.equal(oldRows,4);assert.equal(neg,90);
 console.log(JSON.stringify({status:'pass',actualWhole:results.length,rows:results,allExistingProjected:all,newNativeHeaderProjected:newRows,oldGenericProjected:oldRows,negativeControls:neg,rawImmutable:true,actualProviderCalls:0,merchantCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
