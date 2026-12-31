'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched){if(n==='report-readable-export.js')js=js.replace('genericFollowthrough:genericLearningFollowthrough(s,report,headingGate)','genericFollowthrough:null');if(n==='report-renderer.js')js=js.replace('const genericFollowthrough=window.REPORT_READER_EXPORT?.genericLearningFollowthrough?.(s,report,gate)||null;','const genericFollowthrough=null;');}vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const projection=['career','relationship','year_2027'].map(id=>window.REPORT_READER_EXPORT.genericLearningFollowthrough?.(r.sections.find(s=>s.id===id),r,gate)),html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,probe:(x,g=gate)=>['career','relationship','year_2027'].map(id=>window.REPORT_READER_EXPORT.genericLearningFollowthrough(x.sections.find(s=>s.id===id),x,g)),gate};}



(async()=>{const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal');let actual=0,context=0,old=0,other=0,samples=[];
const labels={
 career:['기존 절차를 바꿔도 되는지 판단할 때','새 방법의 원리를 이해한 뒤 검증할 때'],
 relationship:['가까운 사람의 말을 이해하는 과정','함께할 일에 부족한 것을 마련할 때'],
 year_2027:['내가 맡을 부분을 분명히 할 때','앞서 살핀 자신의 몫, 2027년에서도']
};
const ids=Object.keys(labels),esc=v=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [date,time,variant] of [['1964-09-15','02:20',''],['1964-09-15','14:20',''],['1976-02-15','02:20',''],['1976-02-15','14:20',''],['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){
 const x=await rehearse(date,time,variant);A.equal(x.actualProviderCalls,0);const r=x.result.report,prior=render(r,false),now=render(r,true);
 if(variant){A(now.projection.every(v=>!v));A.equal(prior.html,now.html);A.equal(prior.live,now.live);context++;continue;}
 A(now.projection.every(Boolean));samples.push(r);
 for(let i=0;i<3;i++){const id=ids[i];A.equal(now.projection[i].label,labels[id][id==='year_2027'?(time==='02:20'?0:1):(date==='1964-09-15'?0:1)]);}
 for(const [before,after] of [[prior.html,now.html],[prior.live,now.live]]){
   let expected=before;
   for(let i=0;i<3;i++){
     const s=r.sections.find(s=>s.id===ids[i]),view=now.projection[i];A.equal(view.index,0);
     const previous='<h3 class="report-topic-heading">'+esc(s.bodyLabels[0])+'</h3><p>'+esc(s.body[0])+'</p>';
     const next='<p><strong>'+esc(view.label)+'</strong><br><br>'+view.text.split('\n\n').map(esc).join('<br><br>')+'</p>';
     A(expected.includes(previous),ids[i]);expected=expected.replace(previous,next);
   }
   A.equal(after,expected);
   A(after.includes('출생월'));A(after.includes('8개'));A(after.includes('고민에 대한 자세한 풀이'));
 }
 if(process.argv.includes('--artifacts')){const stem=date+'-'+time.replace(':','');for(const [key,html] of [['before',prior.html],['after',now.html],['before-live',prior.live],['after-live',now.live]])fs.writeFileSync(__dirname+'/'+stem+'-'+key+'.html',html);}
 actual++;
}
for(const r of require('./qa-career-decade-legacy-old9.json')){const a=render(r,false),b=render(r,true);A(b.projection.every(v=>!v));A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const rev of [false,true]){const x=await require('./qa-authored-career-decade-full-rehearsal').rehearse(rev),r=x.result.report,a=render(r,false),b=render(r,true);A(b.projection.every(v=>!v));A.equal(a.html,b.html);A.equal(a.live,b.live);old++;}
for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){const x=await require('./qa-authored-'+n+'-full-rehearsal').rehearse(),r=x.result.report,a=render(r,false),b=render(r,true);A(b.projection.every(v=>!v));A.equal(a.html,b.html);A.equal(a.live,b.live);other++;}
let count=0;
const check=render(samples[0],true),sec=(r,id)=>r.sections.find(s=>s.id===id),contract=r=>r.meta.deliveryContract,v=r=>contract(r).valueDisclosure;
const changes=[
 r=>r.meta.chart.year='乙辰',
 r=>r.meta.chart.year='甲午',
 r=>r.meta.chart.day='丁酉',
 r=>r.meta.chart.hour='丁未',
 r=>sec(r,'career').evidence[0]=sec(r,'career').evidence[0].replace('甲 정인','乙 편인'),
 r=>sec(r,'career').evidence[0]=sec(r,'career').evidence[0].replace('natal.year.hidden.戊','natal.month.hidden.戊'),
 r=>{const x=sec(r,'career'),[refs,suffix]=x.evidence[0].split(' / 해석: ');x.evidence[0]='workstyle: '+refs.slice('workstyle: '.length).split('; ').reverse().join('; ')+' / 해석: '+suffix;},
 r=>sec(r,'career').evidence[0]=sec(r,'career').evidence[0].replace('극합니다','생합니다'),
 r=>sec(r,'career').evidence[0]=sec(r,'career').evidence[0].replace('정인','편인'),
 r=>sec(r,'career').body[0]+=' 추가',
 r=>sec(r,'career').bodyLabels[0]='다른 문구',
 r=>sec(r,'relationship').evidence[0]=sec(r,'relationship').evidence[0].replace(' / 해석:', '; natal.year.stem (연간 甲 정인) / 해석:'),
 r=>sec(r,'relationship').evidence[0]=sec(r,'relationship').evidence[0].replace('乙 편인','乙 정인'),
 r=>sec(r,'relationship').evidence[0]=sec(r,'relationship').evidence[0].replace('natal.day.hidden.乙','natal.year.hidden.乙'),
 r=>sec(r,'relationship').body[0]+=' 추가',
 r=>sec(r,'relationship').bodyLabels[0]='다른 문구',
 r=>sec(r,'year_2027').evidence[0]=sec(r,'year_2027').evidence[0].replace('비견','겁재'),
 r=>sec(r,'year_2027').evidence[0]=sec(r,'year_2027').evidence[0].replace('facts.annualTenGods','facts.unknown'),
 r=>sec(r,'year_2027').body[0]=sec(r,'year_2027').body[0].replace('2월 4일','2월 5일'),
 r=>sec(r,'year_2027').evidence[0]=sec(r,'year_2027').evidence[0].replace('기본 풀이','다른 풀이'),
 r=>v(r).annualRoleAlreadyNatalTopicIds.push('year_2027.change'),
 r=>v(r).knownPublicSourceOverlapTopicIds.reverse(),
 r=>v(r).sameNatalPairAlreadyDeliveredTopicIds.push('year_2027.change'),
 r=>contract(r).actualTopicCount++,
 r=>contract(r).saleApproved=true,
 r=>contract(r).chapters.find(x=>x.id==='relationship').deliveredTopicIds.push('expression'),
 r=>sec(r,'saju_core').body[0]+=' 변경',
 r=>sec(r,'career').body[1]+=' 변경'
];
for(const change of changes){const r=structuredClone(samples[0]);change(r);A(check.probe(r).every(x=>!x),'mutation '+count);count++;}
const repeated=render(samples[1],true);
for(const change of [r=>v(r).annualRoleAlreadyNatalTopicIds=[],r=>sec(r,'year_2027').evidence[0]=sec(r,'year_2027').evidence[0].replace(' (출생 시 같은 글자와 분류가 반복됨)',''),r=>r.meta.chart.hour='辛丑',r=>sec(r,'saju_core').bodyLabels[0]='다른 원문']){const r=structuredClone(samples[1]);change(r);A(repeated.probe(r).every(x=>!x),'repeat mutation '+count);count++;}
for(const g of [{...check.gate,pass:false},{...check.gate,structuralPass:false},{...check.gate,scopeVerification:'unverified'}]){A(check.probe(samples[0],g).every(x=>!x));count++;}
console.log(JSON.stringify({actual,context,old,other,negative:count,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
