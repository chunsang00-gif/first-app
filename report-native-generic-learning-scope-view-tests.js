'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched&&n==='report-readable-export.js'){const a=js.indexOf('function genericLearningScopeProjection(report,gate){'),b=js.indexOf('function verifiedConditionalRecapLabels',a);A(a>=0&&b>a);js=js.slice(0,a)+'function genericLearningScopeProjection(){return null;}\n'+js.slice(b)}vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const projection=window.REPORT_READER_EXPORT.genericLearningScopeProjection?.(r,gate),html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,probe:(x,g=gate)=>window.REPORT_READER_EXPORT.genericLearningScopeProjection(x,g),gate};}

(async()=>{const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal');let actual=0,context=0,old=0,other=0,sample;
for(const [date,time,variant] of [['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){
 const x=await rehearse(date,time,variant);A.equal(x.actualProviderCalls,0);const r=x.result.report,prior=render(r,false),now=render(r,true);
 if(variant){A(!now.projection);A.equal(prior.html,now.html);A.equal(prior.live,now.live);context++;continue;}
 A(now.projection);if(!sample)sample=r;
 for(const txt of [now.html,now.live]){A(txt.includes('출생 때의 풀이와 2027년 풀이를 함께 살펴봤습니다.'));A(!txt.includes('출생 때의 전통 풀이와 10년 동안의 풀이를 구별했습니다.'));A(txt.includes('살려 볼 점'));A(txt.includes('주의할 점'));A(txt.includes('실제 성격을 확인한 결과가 아니라'));A(txt.includes('고민에 대한 자세한 풀이'));}
 const badCover=structuredClone(r);badCover.cover.description='출생 때의 전통 풀이와 10년 동안의 풀이를 구별했습니다.';const corrected=render(badCover,true);A(corrected.projection);A.equal(corrected.html,now.html);A.equal(corrected.live,now.live);actual++;
}
for(const r of require('./qa-career-decade-legacy-old9.json')){const a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const rev of [false,true]){const x=await require('./qa-authored-career-decade-full-rehearsal').rehearse(rev),r=x.result.report,a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){const x=await require('./qa-authored-'+n+'-full-rehearsal').rehearse(),r=x.result.report,a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);other++;}
const check=render(sample,true);
let count=0;
const changes=[
 r=>r.meta.chart.year='乙辰',
 r=>r.meta.chart.day='丙卯',
 r=>r.sections[3].evidence[1]=r.sections[3].evidence[1].replace('乙 편인','甲 편인'),
 r=>r.sections[3].evidence[1]=r.sections[3].evidence[1].replace('辰','酉').replace('연지 乙','월지 乙'),
 r=>r.sections[3].evidence[1]=r.sections[3].evidence[1].replace('정인','편인'),
 r=>r.sections[3].evidence[1]+=' / 해석: 변경',
 r=>r.sections[3].evidence[1]=r.sections[3].evidence[1].replace('도움이나 설명','다른 해석'),
 r=>r.sections[3].body[1]+=' 추가',
 r=>r.sections[3].bodyTopics[1]='change',
 r=>r.meta.deliveryContract.chapters[3].deliveredTopicIds.push('change'),
 r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('career.growth'),
 r=>r.meta.deliveryContract.actualTopicCount++,
 r=>r.meta.deliveryContract.saleApproved=true,
 r=>r.finalJudgment.strengths.push('타고난 능력'),
 r=>r.cover.description='다른 문장',
 r=>r.meta.readerDecision='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.',
 r=>r.sections[3].evidence[0]+=' fortune.activeDecade',
 r=>r.sections[3].evidence[0]=r.sections[3].evidence[1].replace('growth:','workstyle:')
];
for(const change of changes){const r=structuredClone(sample);change(r);A.equal(check.probe(r),null,"mutation "+count);count++;}
for(const g of [{...check.gate,pass:false},{...check.gate,structuralPass:false},{...check.gate,scopeVerification:'unverified'}]){A.equal(check.probe(sample,g),null);count++;}
console.log('negative',count,'PASS');

console.log(JSON.stringify({actual,context,old,other,negative:count,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
