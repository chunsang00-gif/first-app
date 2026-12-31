'use strict';const A=require('assert/strict'),fs=require('fs'),vm=require('vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(r,patched){const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patched){if(n==='report-readable-export.js')js=js.replace('const genericFinal=genericLearningFinalReader(report,headingGate);','const genericFinal=null;');if(n==='report-renderer.js')js=js.replace('const genericFinal=window.REPORT_READER_EXPORT?.genericLearningFinalReader?.(report,gate)||null;','const genericFinal=null;');}vm.runInNewContext(js,ctx,{filename:n});} const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const projection=window.REPORT_READER_EXPORT.genericLearningFinalReader(r,gate),html=window.REPORT_READER_EXPORT.build(r);A.equal(JSON.stringify(r),snap);return {projection,html,live:target.innerHTML,probe:(x,g=gate)=>window.REPORT_READER_EXPORT.genericLearningFinalReader(x,g),gate};}




(async()=>{
 const {rehearse}=require('./qa-authored-generic-learning-full-rehearsal'),W=require('./qa-authored-work62-full-rehearsal');
 let actual=0,truthful=0,context=0,reverse=0,old=0,other=0,negative=0;const samples=[];
 const esc=v=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const replace=(str,from,to)=>{A(str.includes(from),'missing '+from.slice(0,60));return str.replace(from,to);};
 const sec=(r,id)=>r.sections.find(s=>s.id===id),p=t=>'<p>'+esc(t)+'</p>',li=t=>'<li>'+esc(t)+'</li>';
 // The independently verified free-month disclosure may now allocate this
 // MBTI comparison to a collapsed, printable original. Keep the exact
 // reviewed projection visible ahead of that fold; all unrelated HTML
 // (including the source link, original, and focusable target) stays exact.
 function replaceTopic(expected,section,topic){
  const original='<h3 class="report-topic-heading">'+esc(section.bodyLabels[0])+'</h3>'+p(section.body[0]);
  const reviewed='<p><strong>'+esc(topic.label)+'</strong><br><br>'+topic.text.split('\n\n').map(esc).join('<br><br>')+'</p>';
  if(section.id!=='mbti_contradiction'||expected.includes(original))return replace(expected,original,reviewed);
  const fold='<details class="mbti-free-month-original"><summary>기존 비교 풀이 원문 보기</summary><div><strong>'+esc(section.bodyLabels[0])+'</strong><br><br>'+section.body[0].split('\n\n').map(esc).join('<br><br>')+'</div></details>';
  const start=expected.indexOf('<div class="mbti-free-month-repeat">'),end=expected.indexOf(fold,start);
  A(start>=0&&end>start);A.equal(expected.split(fold).length,2);
  A(expected.slice(start,end).includes('class="mbti-free-month-link"'));
  A(expected.slice(start,end).includes('무료 출생월 설명 다시 보기'));
  const href=/href="(#[^"]+)" class="mbti-free-month-link"/.exec(expected.slice(start,end));A(href);
  A(expected.includes('id="'+href[1].slice(1)+'" tabindex="-1"'));
  A(!expected.slice(0,end).includes(esc(section.body[0].split('\n\n')[0])));
  A(!expected.slice(end+fold.length).includes(esc(section.body[0].split('\n\n')[0])));
  return replace(expected,fold,reviewed+fold);
 }
 for(const [date,time] of [['1964-09-15','02:20'],['1964-09-15','14:20'],['1976-02-15','02:20'],['1976-02-15','14:20']]){
 const x=await rehearse(date,time),r=x.result.report,a=render(r,false),b=render(r,true);A.equal(x.actualProviderCalls,0);A(b.projection);samples.push(r);
 const view=b.projection,final=view.final;
 A.equal(view.topics.mbti_contradiction.label,date==='1964-09-15'?'하고 싶은 일과 맡을 책임은 다릅니다':'함께하는 일과 계속 드는 부담');
 A.equal(view.topics.money.label,date==='1964-09-15'?'제안을 실제 거래로 이어 가는 조건':'새로운 방식을 오래 유지할 수 있는지');
 A.equal(view.topics.money.text.includes('두 번 나타나지만'),date==='1964-09-15'&&time==='02:20');
 A(final.body[0].indexOf('지금 일을 계속')<final.body[0].indexOf('새 기술'));A(final.body[0].includes('안전한 환경'));
 for(const [before,after] of [[a.html,b.html],[a.live,b.live]]){
  let expected=before;
  for(const id of ['mbti_contradiction','money']){
    const s=sec(r,id),topic=view.topics[id];
    expected=replaceTopic(expected,s,topic);
    if(topic.subtitle){expected=replace(expected,'<h3 class="report-chapter-subtitle">'+esc(s.title)+'</h3>','<h3 class="report-chapter-subtitle">'+esc(topic.subtitle)+'</h3>');expected=replace(expected,p(s.keyJudgment),p(topic.keyJudgment));}
  }
  const j=r.finalJudgment;
  expected=replace(expected,p(j.headline),p(final.headline));
  expected=replace(expected,j.body.map(p).join(''),final.body.map(p).join(''));
  expected=replace(expected,j.strengths.map(li).join(''),final.strengths.map(li).join(''));
  expected=replace(expected,j.watchouts.map(li).join(''),final.watchouts.map(li).join(''));
  expected=replace(expected,esc(j.closingQuestion),esc(final.closingQuestion));
  A.equal(after,expected);A(after.includes('출생월'));A(after.includes('8개'));A(after.includes('고민에 대한 자세한 풀이'));
 }
 const corrected=(await rehearse(date,time,'',true)).result.report,truth=render(corrected,true);A(truth.projection);A.equal(truth.html,b.html);A.equal(truth.live,b.live);truthful++;
 if(process.argv.includes('--artifacts')){const stem=date+'-'+time.replace(':','');for(const [key,html] of [['before',a.html],['after',b.html],['before-live',a.live],['after-live',b.live]])fs.writeFileSync(__dirname+'/'+stem+'-'+key+'.html',html);}
 actual++;
 }
 const unchanged=r=>{const a=render(r,false),b=render(r,true);A(!b.projection);A.equal(a.html,b.html);A.equal(a.live,b.live);};
 for(const [d,t,variant] of [['1964-09-15','02:20','context'],['1976-02-15','14:20','reverse']]){unchanged((await rehearse(d,t,variant)).result.report);context++;}
 const rReverse=(await rehearse('1976-02-15','14:20','reverse-generic')).result.report,pr=render(rReverse,false),nr=render(rReverse,true);A(nr.projection,'verified reverse MBTI still has repetitive original heading');A.deepEqual(Object.keys(nr.projection.topics),['mbti_contradiction']);A.equal(nr.projection.final,null);
 const rv=nr.projection.topics.mbti_contradiction,rs=sec(rReverse,'mbti_contradiction');A.equal(rv.subtitle,'함께하기로 한 일이 계속될 때');A.equal(rv.keyJudgment,'함께할 마음이 있는 것과 계속 부담할 비용이 마련되는 것은 다른 문제입니다.');A.equal(rv.label,'참여 여부와 매번 드는 비용');
 for(const [before,after] of [[pr.html,nr.html],[pr.live,nr.live]]){let expected=before;expected=replaceTopic(expected,rs,rv);expected=replace(expected,'<h3 class="report-chapter-subtitle">'+esc(rs.title)+'</h3>','<h3 class="report-chapter-subtitle">'+esc(rv.subtitle)+'</h3>');expected=replace(expected,p(rs.keyJudgment),p(rv.keyJudgment));A.equal(after,expected);}
 for(const [d,t] of [['1964-09-15','02:20'],['1964-09-15','14:20'],['1976-02-15','02:20']])unchanged((await rehearse(d,t,'reverse-generic')).result.report);
 for(const mutate of [r=>r.meta.mbti='ENTP',r=>r.meta.chart.month='甲寅',r=>r.meta.chart.day='丙午',r=>sec(r,'mbti_contradiction').body[0]+=' 실제 성격입니다.',r=>sec(r,'mbti_contradiction').keyJudgment='다른 주장',r=>sec(r,'mbti_contradiction').evidence[0]=sec(r,'mbti_contradiction').evidence[0].replace('person.mbti; natal.month.stem','natal.month.stem; person.mbti'),r=>r.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds=[],r=>r.meta.deliveryContract.saleApproved=true]){const bad=structuredClone(rReverse);mutate(bad);A.equal(nr.probe(bad),null);}
 unchanged((await W.rehearseReversed()).result.report);reverse+=2;
 unchanged(require('./qa-reverse-work62-legacy-1800.json'));old++;
 for(const r of require('./qa-career-decade-legacy-old9.json')){unchanged(r);old++;}
 for(const rev of [false,true]){unchanged((await require('./qa-authored-career-decade-full-rehearsal').rehearse(rev)).result.report);other++;}
 for(const n of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){unchanged((await require('./qa-authored-'+n+'-full-rehearsal').rehearse()).result.report);other++;}
 const check=render(samples[0],true),contract=r=>r.meta.deliveryContract;
 for(const change of [
  r=>r.meta.mbti='INFP',
  r=>r.meta.mbti='ISFJ',
  r=>r.meta.chart.month='甲酉',
  r=>r.meta.chart.hour='丁未',
  r=>r.meta.chart.day='丙卯',
  r=>sec(r,'mbti_contradiction').evidence[0]=sec(r,'mbti_contradiction').evidence[0].replace('person.mbti','person.name'),
  r=>sec(r,'mbti_contradiction').evidence[0]=sec(r,'mbti_contradiction').evidence[0].replace('편관','정관'),
  r=>sec(r,'mbti_contradiction').body[0]+=' 실제 성격이다.',
  r=>sec(r,'mbti_contradiction').bodyLabels[0]='다른 이름',
  r=>sec(r,'mbti_contradiction').title='다른 제목',
  r=>sec(r,'mbti_contradiction').keyJudgment='다른 판단',
  r=>sec(r,'money').evidence[0]=sec(r,'money').evidence[0].replace('; natal.hour.stem (시간 辛 편재)',''),
  r=>sec(r,'money').evidence[0]=sec(r,'money').evidence[0].replace('natal.hour.stem','natal.day.stem'),
  r=>sec(r,'money').evidence[0]=sec(r,'money').evidence[0].replace('戊 상관','戊 편재'),
  r=>{const s=sec(r,'money'),[head,tail]=s.evidence[0].split(' / 해석: ');s.evidence[0]='earning: '+head.slice(9).split('; ').reverse().join('; ')+' / 해석: '+tail;},
  r=>sec(r,'money').evidence[0]=sec(r,'money').evidence[0].replace('실제 사건을 예측하지 않습니다.','수익 보장'),
  r=>sec(r,'money').body[0]+=' 투자하면 된다.',
  r=>sec(r,'money').bodyLabels[0]='다른 이름',
  r=>sec(r,'career').body[1]+=' 실제 기술 성공.',
  r=>sec(r,'relationship').evidence[0]+=' 변경',
  r=>sec(r,'saju_core').body[0]+=' 새로운 추측',
  r=>r.finalJudgment.body[0]+=' 무조건 배워라.',
  r=>r.finalJudgment.closingQuestion='성공을 보장합니다.',
  r=>contract(r).valueDisclosure.frameworkComparisonTopicIds=[],
  r=>contract(r).valueDisclosure.knownPublicSourceOverlapTopicIds=[],
  r=>contract(r).chapters.find(s=>s.id==='mbti_contradiction').deliveredTopicIds.push('information'),
  r=>contract(r).saleApproved=true,
  r=>contract(r).actualTopicCount++,
 ]){const r=structuredClone(samples[0]);change(r);A.equal(check.probe(r),null,'mutation '+negative);negative++;}
 const missing=structuredClone(samples[0]);const money=sec(missing,'money'),otherMoney=sec(samples[1],'money');money.body=structuredClone(otherMoney.body);money.bodyLabels=structuredClone(otherMoney.bodyLabels);money.evidence=structuredClone(otherMoney.evidence);A.equal(check.probe(missing),null,'actual repeated ref removed');negative++;
 const falseRepeat=structuredClone(samples[1]),newMoney=sec(falseRepeat,'money'),fullMoney=sec(samples[0],'money');newMoney.body=structuredClone(fullMoney.body);newMoney.bodyLabels=structuredClone(fullMoney.bodyLabels);newMoney.evidence=structuredClone(fullMoney.evidence);A.equal(render(samples[1],true).probe(falseRepeat),null,'false repeat added');negative++;
 for(const g of [{...check.gate,pass:false},{...check.gate,structuralPass:false},{...check.gate,scopeVerification:'unverified'}]){A.equal(check.probe(samples[0],g),null);negative++;}
 console.log(JSON.stringify({actual,truthful,context,reverse,old,other,negative,rawImmutable:true,provider:0,merchant:0,saleApproved:false}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
