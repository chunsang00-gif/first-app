'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched){if(n==='report-readable-export.js')js=js.replace('genericCore:genericLearningCoreProjection(s,report,headingGate)','genericCore:null');if(n==='report-renderer.js')js=js.replace('const genericCore=window.REPORT_READER_EXPORT?.genericLearningCoreProjection?.(s,report,gate)||null;','const genericCore=null;');}vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const projection=window.REPORT_READER_EXPORT.genericLearningCoreProjection?.(r.sections.find(s=>s.id==='saju_core'),r,gate),html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,probe:(x,g=gate)=>window.REPORT_READER_EXPORT.genericLearningCoreProjection(x.sections.find(s=>s.id==='saju_core'),x,g),gate};}


(async()=>{const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal');let actual=0,context=0,old=0,other=0,samples=[];
const hourLabels=['무엇을 끝낼지 정하면 준비가 쉬워집니다','맡을 몫과 완성할 결과는 서로 연결됩니다'];
const monthLabels=['갑작스러운 부탁을 받을 때 맡을 범위','꾸준히 배우려면 감당할 비용도 조건입니다'];
for(const [date,time,variant] of [['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){
 const x=await rehearse(date,time,variant);A.equal(x.actualProviderCalls,0);const r=x.result.report,prior=render(r,false),now=render(r,true);
 if(variant){A(!now.projection);A.equal(prior.html,now.html);A.equal(prior.live,now.live);context++;continue;}
 A(now.projection);samples.push(r);const s=r.sections[0],projected=now.projection;A.deepEqual(Array.from(projected.bodyTopics),s.bodyTopics);A.deepEqual(Array.from(projected.evidence),s.evidence);
 A.equal(projected.bodyLabels[0],hourLabels[time==='02:20'?0:1]);A.equal(projected.bodyLabels[1],monthLabels[date==='1964-09-15'?0:1]);
 for(const [before,after] of [[prior.html,now.html],[prior.live,now.live]]){
   for(const label of projected.bodyLabels){A(!before.includes(label));A(after.includes(label));}
   for(const label of s.bodyLabels)A(!after.includes(label));
   for(const body of projected.body){for(const paragraph of body.split('\n\n'))A(after.includes(paragraph));}
   for(const body of s.body)A(before.includes(body));
   // Exact complete view diff: only two paragraphs/headings may change.
   let expected=before;
   for(let i=0;i<2;i++){
     const previous='<h3 class="report-topic-heading">'+s.bodyLabels[i]+'</h3><p>'+s.body[i]+'</p>';
     const next='<p><strong>'+projected.bodyLabels[i]+'</strong><br><br>'+projected.body[i].split('\n\n').join('<br><br>')+'</p>';
     A(expected.includes(previous));expected=expected.replace(previous,next);
   }
   A.equal(after,expected);
   for(const token of ['출생월','8개','고민에 대한 자세한 풀이','출생 때의 풀이와 2027년 풀이를 함께 살펴봤습니다.']){A(before.includes(token));A(after.includes(token));}
   A.equal((before.match(/class="[^"]*free-month-recap/g)||[]).length,(after.match(/class="[^"]*free-month-recap/g)||[]).length);
 }
 if(process.argv.includes('--artifacts')){const stem=date+'-'+time.replace(':','');for(const [key,html] of [['before',prior.html],['after',now.html],['before-live',prior.live],['after-live',now.live]])fs.writeFileSync(__dirname+'/'+stem+'-'+key+'.html',html);}
 actual++;
}
for(const r of require('./qa-career-decade-legacy-old9.json')){const a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const rev of [false,true]){const x=await require('./qa-authored-career-decade-full-rehearsal').rehearse(rev),r=x.result.report,a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){const x=await require('./qa-authored-'+n+'-full-rehearsal').rehearse(),r=x.result.report,a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);other++;}
let count=0;
const changes=[
 r=>r.meta.chart.hour='辛未', // hidden 己 still present: semantic unchanged, tested separately below
 r=>r.meta.chart.hour='辛酉',
 r=>r.meta.chart.month='癸亥',
 r=>r.meta.chart.day='丙卯',
 r=>r.sections[0].evidence[0]=r.sections[0].evidence[0].replace('편재','정재'),
 r=>r.sections[0].evidence[0]=r.sections[0].evidence[0].replace('辛','庚'),
 r=>r.sections[0].evidence[0]=r.sections[0].evidence[0].replace('natal.hour','natal.year'),
 r=>{const s=r.sections[0];const [prefix,suffix]=s.evidence[0].split(' / 해석: ');const refs=prefix.slice(13).split('; ');s.evidence[0]='temperament: '+refs.reverse().join('; ')+' / 해석: '+suffix;},
 r=>r.sections[0].evidence[0]+=' / 해석: 방향 반대',
 r=>r.sections[0].evidence[1]=r.sections[0].evidence[1].replace('뒷받침','제약'),
 r=>r.sections[0].body[0]+=' 추가',
 r=>r.sections[0].bodyLabels[0]='다른 문구',
 r=>r.sections[0].bodyTopics.reverse(),
 r=>r.meta.deliveryContract.chapters[0].deliveredTopicIds.reverse(),
 r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('saju_core.temperament'),
 r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds=r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.filter(x=>x!=='saju_core.strength'),
 r=>r.meta.deliveryContract.actualTopicCount++,
 r=>r.meta.deliveryContract.saleApproved=true,
 r=>r.sections[3].body[1]+=' 추가'
];
const check=render(samples[0],true);
for(const change of changes.slice(1)){const r=structuredClone(samples[0]);change(r);A.equal(check.probe(r),null,'mutation '+count);count++;}
const sourceCompatible=structuredClone(samples[0]);changes[0](sourceCompatible);A(check.probe(sourceCompatible),'same actual pair maps to same copy rather than exact chart whitelist');
const month=render(samples[2],true);
for(const change of [r=>r.sections[0].evidence[1]=r.sections[0].evidence[1].replace('; facts.structuralEvidence.monthCommand',''),r=>r.sections[0].evidence[1]=r.sections[0].evidence[1].replace('monthCommand','fakeCommand'),r=>r.sections[0].evidence[1]=r.sections[0].evidence[1].replace('甲 정인','丙 겁재'),r=>r.meta.chart.month='庚亥']){const r=structuredClone(samples[2]);change(r);A.equal(month.probe(r),null,'month mutation '+count);count++;}
for(const g of [{...check.gate,pass:false},{...check.gate,structuralPass:false},{...check.gate,scopeVerification:'unverified'}]){A.equal(check.probe(samples[0],g),null);count++;}
console.log(JSON.stringify({actual,context,old,other,negative:count,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
