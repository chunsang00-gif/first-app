'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched&&n==='report-readable-export.js')js=js.replace("const reverse=m?.readerDecision==='새로운 기술을 배울지 기존 일을 유지할지 고민입니다.';","const reverse=false;");vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const api=window.REPORT_READER_EXPORT,projection=api.genericLearningScopeProjection(r,gate),html=api.build(r),generic=api.genericLearningCoreProjection(r.sections[0],r,gate),core=api.coreReaderProjection(r.sections[0],r),follow=['career','relationship','year_2027'].map(id=>api.genericLearningFollowthrough(r.sections.find(s=>s.id===id),r,gate));A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,generic,core,follow,final:api.genericLearningFinalReader(r,gate),probe:(x,g=gate)=>api.genericLearningScopeProjection(x,g),gate};}




(async()=>{
 const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal'),W=require('./qa-authored-work62-full-rehearsal');
 const escape=v=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const replace=(html,from,to)=>{A(html.includes(from),'missing baseline fragment '+from.slice(0,60));return html.replace(from,to);};
 const topic=(html,s,i,label,text)=>replace(html,'<h3 class="report-topic-heading">'+escape(s.bodyLabels[i])+'</h3><p>'+escape(s.body[i])+'</p>','<p><strong>'+escape(label)+'</strong><br><br>'+text.split('\n\n').map(escape).join('<br><br>')+'</p>');
 let actual=0,forward=0,context=0,archive=0,other=0,negative=0;const samples=[];
 for(const [name,x] of [['generic',await rehearse('1976-02-15','14:20','reverse-generic')],['work62',await W.rehearseReversed()]]){
  A.equal(x.actualProviderCalls??x.actualModelCalls,0);const r=x.result.report,a=render(r,false),b=render(r,true);samples.push(r);
  A(!a.projection);A(b.projection);A.equal(b.projection.coverDescription,r.cover.description);
  A.equal(r.meta.deliveryContract.actualTopicCount,name==='generic'?8:13);
  const growth=r.sections.find(s=>s.id==='career').body[1];A(growth.indexOf('새로운 기술을 배')<growth.indexOf('기존 일을 유지'));A(growth.includes('안전한 환경'));
  for(const [before,after] of [[a.html,b.html],[a.live,b.live]]){
   let expected=before;
   if(name==='generic'){
    A(b.generic);A(b.follow.every(Boolean));
    // The verified reverse MBTI projection is now a downstream consumer of
    // this exact scope. Keep the whole diff exact, including this reviewed
    // paragraph and heading; do not disable it or relax the comparison.
    A(!a.final);A(b.final);A.deepEqual(Object.keys(b.final.topics),['mbti_contradiction']);A.equal(b.final.final,null);
    const mbti=r.sections.find(s=>s.id==='mbti_contradiction'),mbtiView=b.final.topics.mbti_contradiction;
    A.equal(mbtiView.subtitle,'함께하기로 한 일이 계속될 때');A.equal(mbtiView.keyJudgment,'함께할 마음이 있는 것과 계속 부담할 비용이 마련되는 것은 다른 문제입니다.');A.equal(mbtiView.label,'참여 여부와 매번 드는 비용');
    expected=topic(expected,mbti,0,mbtiView.label,mbtiView.text);
    expected=replace(expected,'<h3 class="report-chapter-subtitle">'+escape(mbti.title)+'</h3>','<h3 class="report-chapter-subtitle">'+escape(mbtiView.subtitle)+'</h3>');
    expected=replace(expected,'<p>'+escape(mbti.keyJudgment)+'</p>','<p>'+escape(mbtiView.keyJudgment)+'</p>');
    for(let i=0;i<2;i++)expected=topic(expected,r.sections[0],i,b.generic.bodyLabels[i],b.generic.body[i]);
    for(const [i,id] of ['career','relationship','year_2027'].entries()){
     const s=r.sections.find(s=>s.id===id),view=b.follow[i];
     expected=topic(expected,s,0,view.label,view.text);
    }
   }else{
    A(!b.generic);A(b.follow.every(v=>!v));A(!b.final);A.notEqual(b.core,r.sections[0]);
    expected=replace(expected,'<h2>사주 기본</h2>','<h2>사주 기본</h2><h3>'+escape(b.core.title)+'</h3>');
    expected=replace(expected,'<p>'+escape(r.sections[0].keyJudgment)+'</p>','<p>'+escape(b.core.keyJudgment)+'</p>');
    for(let i=0;i<2;i++)expected=topic(expected,r.sections[0],i,b.core.bodyLabels[i],b.core.body[i]);
   }
   const strength=escape(r.finalJudgment.strengths[0]),summary=r.finalJudgment.body[0],marker='<p>'+escape(summary)+'</p>';
   expected=replace(expected,marker,marker+'<p class="conditional-recap-note">실제 성격을 확인한 결과가 아니라, 풀이를 생활에 적용할 때 살펴볼 점입니다.</p>');
   expected=replace(expected,'<strong>강점</strong>','<strong>살려 볼 점</strong>');
   expected=replace(expected,'<strong>주의점</strong>','<strong>주의할 점</strong>');
   A.equal(after,expected);
   for(const marker of [r.cover.description,'고민에 대한 자세한 풀이','출생월',strength])A(after.includes(escape(marker)));
  }actual++;
 }
 function unchanged(r){const a=render(r,false),b=render(r,true);A.equal(a.html,b.html);A.equal(a.live,b.live);return b;}
 for(const [d,t] of [['1964-09-15','02:20'],['1964-09-15','14:20'],['1976-02-15','02:20'],['1976-02-15','14:20']]){unchanged((await rehearse(d,t)).result.report);forward++;}
 unchanged((await W.rehearse()).result.report);forward++;
 for(const [d,t,variant] of [['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){A(!unchanged((await rehearse(d,t,variant)).result.report).projection);context++;}
 const old=require('./qa-reverse-work62-legacy-1800.json');A.equal(old.meta.readerDecision,'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.');A.equal(old.meta.deliveryContract.actualTopicCount,13);A(!unchanged(old).projection);archive++;
 for(const r of require('./qa-career-decade-legacy-old9.json')){A(!unchanged(r).projection);archive++;}
 for(const rev of [false,true]){A(!unchanged((await require('./qa-authored-career-decade-full-rehearsal').rehearse(rev)).result.report).projection);other++;}
 for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86']){unchanged((await require('./qa-authored-'+n+'-full-rehearsal').rehearse()).result.report);other++;}
 const sec=(r,id)=>r.sections.find(s=>s.id===id),contract=r=>r.meta.deliveryContract;
 const mutations=[
  r=>r.meta.chart.day='丙酉',
  r=>r.meta.chart.month='庚午',
  r=>r.meta.chart.year='丙申',
  r=>r.meta.readerDecision='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',
  r=>r.meta.decisionContext={currentWork:'검수',targetSkill:'교육'},
  r=>r.meta.readerDecisionContext={currentWork:'검수',targetSkill:'교육'},
  r=>sec(r,'career').body[1]+=' 추측',
  r=>{const s=sec(r,'career'),a=s.body[1].split('\n\n');s.body[1]=[a[0],a[2],a[1],a[3]].join('\n\n')},
  r=>sec(r,'career').evidence[1]=sec(r,'career').evidence[1].replace('정인','편인'),
  r=>{const s=sec(r,'career'),[head,tail]=s.evidence[1].split(' / 해석: ');s.evidence[1]='growth: '+head.slice(8).split('; ').reverse().join('; ')+' / 해석: '+tail;},
  r=>sec(r,'career').evidence[1]=sec(r,'career').evidence[1].replace('지도받는 안전한 환경','혼자서 작업하는 환경'),
  r=>sec(r,'career').bodyLabels[1]='다른 제목',
  r=>sec(r,'career').bodyTopics.reverse(),
  r=>contract(r).actualTopicCount++,
  r=>contract(r).actualChapterCount++,
  r=>contract(r).saleApproved=true,
  r=>contract(r).chapters[3].deliveredTopicIds.reverse(),
  r=>contract(r).valueDisclosure.knownPublicSourceOverlapTopicIds.push('career.growth'),
  r=>contract(r).valueDisclosure.annualRoleAlreadyNatalTopicIds=[],
  r=>r.cover.description='출생 때의 전통 풀이와 10년 동안의 풀이를 구별했습니다.',
  r=>r.finalJudgment.body[0]='새 기술을 배우세요.',
  r=>r.finalJudgment.strengths=['타고난 능력'],
  r=>r.finalJudgment.closingQuestion='성공을 확인했습니다.'
 ];
 const check=render(samples[0],true);
 for(const change of mutations){const r=structuredClone(samples[0]);change(r);A.equal(check.probe(r),null,'mutation '+negative);negative++;}
 const work=render(samples[1],true);
 for(const change of [r=>sec(r,'saju_core').body[0]+=' 변경',r=>r.meta.chart.hour='壬辰',r=>contract(r).valueDisclosure.sameNatalPairAlreadyDeliveredTopicIds=[],r=>r.finalJudgment=structuredClone(old.finalJudgment)]){
  const r=structuredClone(samples[1]);change(r);A.equal(work.probe(r),null,'work mutation '+negative);negative++;
 }
 for(const gate of [{...check.gate,pass:false},{...check.gate,structuralPass:false},{...check.gate,scopeVerification:'unverified'}]){A.equal(check.probe(samples[0],gate),null);negative++;}
 console.log(JSON.stringify({actual,forward,context,archive,other,negative,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
