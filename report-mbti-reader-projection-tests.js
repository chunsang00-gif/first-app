'use strict';
// Independent QA using canonical normal decoder output (no paid/provider calls).
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fixture=require('./report-mbti-reader-projection-fixture');
function runtime(full=false){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},
 LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},
 REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'fixture-only'})},
 REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const ctx={window,document,console,requestAnimationFrame:fn=>fn()};
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js',...(full?['report-validator.js']:[]),'report-renderer.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 const reader=window.REPORT_READER_EXPORT;
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 function view(report){
  const raw=JSON.stringify(report),output=reader.build(report);
  assert.equal(window.REPORT_RENDERER.render(report,target).pass,true);
  assert.equal(JSON.stringify(report),raw);
  return [target.innerHTML,output];
 }
 return {reader,view};
}
const {reader,view}=runtime();
assert.equal(typeof reader.mbtiReaderProjections,'function','new normal MBTI family missing');
const records=fixture.buildAll(),types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(j=>e+s+t+j))));
assert.deepEqual(records.map(rec=>rec.type).sort(),types.sort());
const clone=structuredClone,ids=['information','judgment','energy','planning'];
const terms={
 I:['혼자 생각','책','대화','친구가 많거나 적'],
 E:['다른 사람','책','대화','사귀는 능력'],
 J:['계획','전시','예매 마감','성실함'],
 P:['계획','전시','예매 마감','마감을 어긴'],
 S:['구체적인 사실','경험','주소','휴무일','기억력','알 수 없'],
 N:['연결','해석','정류장','출입구','길을 얼마나 잘 찾는지','알 수 없'],
 T:['원칙','제안서','예외','자료','공감 능력','알 수 없'],
 F:['가치','영향','작은 글씨','종이','친절','알 수 없']
};
const reviewedCopy={
 "I": [
  "입력하신 {type}에서 I는 다른 사람과 의견을 나누기 전에 혼자 생각을 정리하는 과정이 더 편안하다는 선호를 뜻합니다.",
  "친구들과 함께 읽은 책에 대해 이야기한다고 해봅시다. 모임 전에 인상 깊었던 부분과 궁금한 점을 짧게 적어 두면 대화를 시작하기가 한결 수월할 수 있습니다. 그렇다고 모든 답을 혼자 정해 갈 필요는 없습니다. 대화에서 생각이 달라지거나 새로운 질문이 생길 수도 있으니까요.",
  "어떤 방식이 더 편안한지에 관한 입력이며, 친구가 많거나 적다는 뜻은 아닙니다."
 ],
 "E": [
  "입력하신 {type}에서 E는 다른 사람과 이야기하거나 활동을 함께하면서 생각을 정리하는 쪽을 선호한다는 뜻입니다.",
  "친구들과 같은 책을 읽고 모인다고 해봅시다. 처음부터 의견을 완성해 가기보다 서로 인상 깊었던 부분을 이야기하는 중에 궁금한 점이나 다른 해석을 발견할 수 있습니다. 하지만 대화에서 떠오른 생각을 모두 결론으로 삼기보다 필요한 내용은 책을 다시 읽으며 확인할 수 있습니다.",
  "이 설명은 대화를 시작하는 방식의 차이를 다룹니다. 실제 말수나 사람을 사귀는 능력에 대한 평가는 아닙니다."
 ],
 "J": [
  "입력하신 {type}에서 J는 결정할 일을 미리 정리하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했는데 전시 장소는 아직 공지되지 않았다고 해봅시다. 예매 마감과 만날 시간을 먼저 정해 두면 당일 서두르지 않을 수 있습니다. 장소나 이동 시간을 모르는 상태에서 모든 일정을 확정하면 다시 계획을 세워야 하므로, 확정 가능한 것과 남겨 둘 것을 나눠 놓는 방법도 있습니다.",
  "계획을 먼저 세우려는 선호를 설명한 것이며, 성실함이나 실제 마감 준수 여부와는 별개입니다."
 ],
 "P": [
  "입력하신 {type}에서 P는 새 정보가 들어올 때 계획을 바꿀 수 있도록 결정의 여지를 남겨 두는 쪽을 선호한다는 뜻입니다.",
  "친구와 주말에 전시를 보기로 했지만 아직 장소가 확정되지 않았다고 해봅시다. 이동 순서를 미리 확정하지 않으면 장소 공지에 맞춰 일정을 조정하기 쉽습니다. 다만 예매 마감처럼 기다리면 선택 자체가 사라지는 일은 먼저 정해야 합니다. 바꿀 수 있는 일정과 결정해야 할 시점을 나누는 것이 도움이 됩니다.",
  "일정을 정하는 방식에 관한 선호이며, 일을 미루거나 마감을 어긴다는 뜻은 아닙니다."
 ],
  "S": [
    "입력하신 {type}에서 S는 새 정보를 접할 때 구체적인 사실과 직접 경험부터 살피는 쪽을 뜻합니다.",
    "어떤 장소의 안내문에 주소와 문 여는 시간은 나와 있는데 휴무일은 빠져 있다고 해봅시다. 적혀 있는 주소와 시간부터 확인하고, 휴무일은 방문 전에 따로 알아볼 수 있습니다. 전에 비슷한 장소가 문을 열었다고 해서 이번 장소도 같은 요일에 영업한다고 볼 수는 없습니다.",
    "이 설명만으로 실제 기억력이 얼마나 좋은지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
  ],
  "N": [
    "입력하신 {type}에서 N은 새 정보를 읽을 때 서로 다른 자료가 어떻게 연결되는지, 어떤 해석이 가능한지부터 생각하는 쪽을 뜻합니다.",
    "처음 가는 장소의 안내문에 건물 이름과 버스 정류장 정보가 따로 나와 있다고 해봅시다. 두 정보를 연결해 보면 몇 가지 길을 떠올릴 수 있습니다. 하지만 실제로 그 길을 이용하려면 지도에서 걸어갈 수 있는 길이 있는지, 지금 열려 있는 출입구가 어디인지 따로 확인해야 합니다. 길을 떠올리는 것과 실제로 갈 수 있는지는 별개의 문제입니다.",
    "입력하신 유형만으로 실제로 길을 얼마나 잘 찾는지, 정보를 얼마나 정확하게 판단하는지는 알 수 없습니다."
  ],
  "T": [
    "입력하신 {type}에서 T는 판단할 때 앞뒤가 맞는지, 같은 원칙을 적용할 수 있는지부터 살피는 쪽을 뜻합니다.",
    "모임에서 두 사람의 제안서를 받아 하나를 고른다고 해봅시다. 제출된 자료를 살펴보고 두 제안이 모두 충족해야 할 조건을 먼저 정할 수 있습니다. 한쪽에만 예외를 두려면 다른 쪽에도 그 예외를 적용할 수 있는지 따져 봐야 합니다. 다만 자료가 충분하지 않다면 같은 기준을 적용해도 어느 제안이 더 적합한지는 아직 알 수 없습니다.",
    "이 유형만으로 다른 사람보다 판단을 더 잘하는지, 공감 능력이나 지능이 어느 정도인지는 알 수 없습니다."
  ],
  "F": [
    "입력하신 {type}에서 F는 결정을 내릴 때 중요하게 여기는 가치와 그 결정이 사람들에게 어떤 영향을 줄지부터 살피는 쪽을 뜻합니다.",
    "모임 공지를 종이로 할지 화면으로 보여 줄지 고른다고 해봅시다. 화면의 작은 글씨를 읽기 어려운 사람이 있을 수 있고, 반대로 종이 안내를 받기 어려운 사람도 있을 수 있습니다. 누구도 중요한 안내를 놓치지 않는 것이 중요하다면, 각각의 방식이 참여자에게 어떤 영향을 주는지 비교해 볼 수 있습니다.",
    "입력하신 유형만으로 실제로 얼마나 친절한지, 공감을 얼마나 잘하는지, 논리적으로 얼마나 잘 판단하는지는 알 수 없습니다."
  ]
};
const NOTICE='아래는 입력하신 MBTI 유형의 선호에 관한 설명입니다. 실제 성격이나 능력을 측정한 결과는 아닙니다.';
const coherentCopy={
 S:['확인한 사실부터 보기','새 정보를 받아들일 때 구체적인 사실과 직접 경험부터 살피는 방식을 선호한다는 뜻입니다. 자료에 적힌 내용과 아직 확인하지 못한 부분을 나눠 두면 무엇을 더 알아야 하는지 분명해집니다. 실제 기억력이나 정보 판단의 정확성을 평가한 것은 아닙니다.'],
 N:['정보 사이의 연결 살피기','새 정보를 받아들일 때 서로 어떻게 연결되고 어떤 가능성이 있는지를 먼저 떠올리는 방식을 선호한다는 뜻입니다. 여러 가능성을 생각하더라도 확인된 정보와 아직 가정인 부분을 나눠 볼 수 있습니다. 실제 창의력이나 판단의 정확성을 측정한 것은 아닙니다.'],
 T:['같은 기준으로 선택하기','선택할 때 앞뒤가 맞는지, 같은 기준으로 비교할 수 있는지를 먼저 살피는 방식을 선호한다는 뜻입니다. 상황이 다르면 어느 경우에 예외를 둘 수 있는지도 따져볼 수 있습니다. 실제 지능이나 공감 능력, 판단의 우열을 평가한 것은 아닙니다.'],
 F:['중요한 가치와 다른 사람의 입장','선택할 때 자신이 중요하게 여기는 가치와 다른 사람에게 미칠 영향을 먼저 살피는 방식을 선호한다는 뜻입니다. 선택의 영향을 받는 사람이 있다면 그 입장을 함께 고려하는 기준입니다. 실제 친절함이나 공감 능력, 논리적 판단 능력을 평가한 것은 아닙니다.'],
 I:['혼자 생각을 정리할 시간','다른 사람과 이야기하기 전에 혼자 생각을 정리하는 편이 편안하다는 뜻입니다. 의견을 말하기 전에 궁금한 점을 적어 두는 것도 한 방법이겠지요. 말수가 적거나 사람을 사귀기 어렵다는 뜻은 아닙니다.'],
 E:['이야기를 나누며 생각 정리하기','다른 사람과 대화하거나 같이 활동하면서 생각을 정리하는 편을 선호한다는 뜻입니다. 대화 중 새 질문이나 관점을 발견할 수도 있습니다. 실제 말수나 사회성을 평가한 것은 아닙니다.'],
 J:['일정을 미리 정해 두기','결정할 일을 먼저 정하고 계획에 맞춰 진행하는 쪽을 선호한다는 뜻입니다. 마감이 있는 일과 미리 정하기 어려운 일을 구별해 두면 상황이 달라져도 계획을 조정할 수 있습니다. 실제 성실함이나 마감 준수 여부를 평가한 것은 아닙니다.'],
 P:['새 상황에 맞춰 바꿀 여유','새로운 정보가 들어올 때 계획을 바꿀 여지를 남겨 두는 쪽을 선호한다는 뜻입니다. 바꿀 수 있는 일정과 기다리면 선택할 기회가 사라지는 일을 나눠 생각할 수 있습니다. 일을 미루거나 마감을 어기는 사람이라는 뜻은 아닙니다.']
};
let positive=0,negative=0;
const projected=(s,r)=>Array.from(reader.mbtiReaderProjections(s,r));
function verify(r,{proofs,fullRuntime}={}){
 const s=r.sections.find(s=>s.id==='mbti_contradiction'),rt=fullRuntime||{reader,view};
 const raw=JSON.stringify(r),p=Array.from(rt.reader.mbtiReaderProjections(s,r));
 // All 16 canonical standalone legacy fixtures intentionally retain their
 // original type-specific wording. Only the verified full native header
 // selects the independently reviewed coherent dimension presentation.
 const native=require('./report-native-mbti-header-view').verified(s,r);
 assert.equal(native,Boolean(fullRuntime));
 assert.equal(p.length,4,r.meta.mbti);
 for(const [key,position] of [['information',1],['judgment',2],['energy',0],['planning',3]]){
  const index=s.bodyTopics.indexOf(key),x=p.find(row=>row.index===index);
  assert(index>=0);assert(x);assert.notEqual(x.text,s.body[index]);
  assert.equal(typeof x.label,'string');assert(x.label.length>0);
  const code=r.meta.mbti[position];
  if(native){
   const [label,text]=coherentCopy[code];
   assert.equal(x.label,label);assert.equal(x.text,(x===p[0]?NOTICE+'\n\n':'')+text);
   assert.equal(x.text.includes(r.meta.mbti),false);
  }else{
   assert(x.text.includes(r.meta.mbti));assert(x.text.includes(code));
   assert.equal(x.text.split('\n\n').length,3);
   assert.equal(x.text,reviewedCopy[code].map(t=>t.replace('{type}',r.meta.mbti)).join('\n\n'));
   for(const term of terms[code])assert(x.text.includes(term),code+' missing '+term);
  }
  if(proofs){
   const proof=proofs[key];
   assert.equal(proof.selectedCode,code);
   assert.equal(proof.natalEvidenceUsed,false);
   assert.equal(proof.independentPaidValueApproved,false);
   assert.equal(s.body[index],proof.text);assert.equal(s.bodyLabels[index],proof.label);
   assert.equal(s.evidence[index],key+': person.mbti / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit);
  }
  const display=rt.reader.readerParagraphHtml(x.text,x.label,true);
  for(const html of rt.view(r)){
   assert.equal(html.split(NOTICE).length-1,native?1:0);
   assert(html.includes(display),r.meta.mbti+' projected paragraph missing');
   assert(!html.includes(s.body[index]),'old raw body visible');
   const context=require('./report-native-mbti-money-context-view').project(s,r);
   if(context){
    assert.equal(context.title,'함께 쓰는 돈이라면 누구와 상의할까');
    assert(native);
    assert.equal(context.projection.label,'내가 비교할 돈과 함께 쓰기로 한 돈');
    assert.equal(context.keyJudgment,'내 돈을 비교하는 기준과 함께 내기로 한 비용은 별개의 문제입니다.');
    assert(html.includes(context.keyJudgment));
   }else assert(html.includes(s.keyJudgment),'header changed');
   for(const i of s.bodyTopics.map((t,i)=>ids.includes(t)?-1:i).filter(i=>i>=0)){
    if(context?.projection.index===i){
     assert(html.includes(rt.reader.readerParagraphHtml(context.projection.text,context.projection.label,true)),'exact contextual agreement lost');
     assert(!html.includes(s.body[i]),'old agreement unexpectedly visible');
    }else assert(html.includes(s.body[i]),'unchanged companion lost');
   }
  }
 }
 assert.equal(JSON.stringify(r),raw);
}
for(const rec of records){
 const {type}=rec,r=clone(rec.report),s=r.sections[0];r.finalJudgment={closingQuestion:'검사용 외곽 문장'};
 assert.equal(r.meta.mbti,type);verify(r,{proofs:rec.proofs});positive+=4;
 const globalControls=[
  (r,s)=>delete r.meta.mbti,(r,s)=>r.meta.mbti='모름',(r,s)=>r.meta.mbti='isfp',(r,s)=>r.meta.mbti=123,
  (r,s)=>r.meta.mbti=type.replace(/^[EI]/,type[0]==='E'?'I':'E'),
  (r,s)=>s.id='relationship',(r,s)=>s.title+='!',(r,s)=>s.keyJudgment+='!',
  (r,s)=>delete s.bodyTopics,(r,s)=>delete s.evidence,(r,s)=>delete s.bodyLabels,(r,s)=>delete s.body,
  (r,s)=>s.bodyTopics.pop(),(r,s)=>s.bodyLabels.pop(),(r,s)=>s.evidence.pop(),(r,s)=>s.body.pop(),
  (r,s)=>s.bodyTopics[0]='information',(r,s)=>s.bodyTopics[0]='unknown',
  (r,s)=>s.body[0]='',(r,s)=>s.bodyLabels[0]=' ',(r,s)=>s.evidence[0]=null,
  (r,s)=>{for(const k of ['bodyTopics','bodyLabels','body','evidence'])s[k].reverse()}
 ];
 for(const mutate of globalControls){
  const bad=clone(r),section=bad.sections[0];mutate(bad,section);
  assert.equal(projected(section,bad).length,0,type+' invalid global shape accepted: '+mutate);negative++;
 }
 for(const key of ids){
  const i=s.bodyTopics.indexOf(key);
  const controls=[
   x=>x.body[i]+='!',x=>x.bodyLabels[i]+='!',x=>x.evidence[i]+='!',
   x=>x.evidence[i]=x.evidence[i].replace(' / 해석: ',' / 해석: 다른 뜻 '),
   x=>x.evidence[i]=x.evidence[i].replace(' / 조건: ',' / 조건: 다른 조건 '),
   x=>x.evidence[i]=x.evidence[i].replace(' / 한계: ',' / 한계: 다른 한계 '),
   x=>x.evidence[i]=x.evidence[i].replace('person.mbti','natal.month.stem'),
   x=>{x.bodyLabels[i]=s.bodyLabels[s.bodyTopics.indexOf(key==='information'?'judgment':'information')]},
   x=>{x.body[i]=s.body[s.bodyTopics.indexOf(key==='information'?'judgment':'information')]},
  ];
  for(const mutate of controls){
   const bad=clone(r),section=bad.sections[0];mutate(section);
   assert(!projected(section,bad).some(x=>x.index===i),type+' invalid '+key+' accepted: '+mutate);negative++;
  }
  const mutated=clone(r);mutated.sections[0].body[i]+=' 다른 문장입니다.';
  const original=JSON.stringify(mutated);
  for(const html of view(mutated))assert(html.includes(mutated.sections[0].body[i]));
  assert.equal(JSON.stringify(mutated),original);
 }
 // Optional omitted topic and unknown-only topic: presentation does not invent missing rows.
 for(const omit of [['judgment'],['information'],ids]){
  const partial=clone(r),x=partial.sections[0],keep=x.bodyTopics.map((t,i)=>omit.includes(t)?-1:i).filter(i=>i>=0);
  for(const k of ['bodyTopics','bodyLabels','body','evidence'])x[k]=keep.map(i=>x[k][i]);
  const p=projected(x,partial);assert.equal(p.length,4-omit.length);
  for(const row of p)assert(ids.includes(x.bodyTopics[row.index]));
  assert(x.bodyTopics.every(t=>!omit.includes(t)));
 }
 // These rows describe self-reported preferences only, never natal facts.
 // Changing unrelated chart metadata does not change these exact explanations.
 const independentChart=clone(r);independentChart.meta.chart={year:'甲子',month:'乙丑',day:'丙寅',hour:'丁卯'};
 assert.deepEqual(JSON.stringify(projected(independentChart.sections[0],independentChart)),JSON.stringify(projected(s,r)));
 // Meta type may differ only in E/I or J/P; even when selected code agrees,
 // embedded canonical input type must match exactly.
 for(const other of records.filter(rec=>rec.type!==type)){
  const bad=clone(r);bad.meta.mbti=other.type;
  assert.equal(projected(bad.sections[0],bad).length,0,type+' cross-type accepted '+other.type);negative++;
 }
}
assert.equal(positive,64);
async function main(){
 const fullRuntime=runtime(true),rehearsals=[
  ['ISFP',()=>require('./qa-authored-money-full-rehearsal').rehearse('all-dimensions')],
  ['ENTP',()=>require('./qa-authored-money94entp-full-rehearsal').rehearse()]
 ];
 for(const [type,run] of rehearsals){
  const result=await run(),r=result.result.report;
  assert.equal(result.result.status,'ready');
  assert.equal(result.actualModelCalls,0);assert.equal(result.merchantCalls,0);assert.equal(result.saleApproved,false);
  assert.equal(r.meta.mbti,type);assert(r.meta.deliveryContract);
  const raw=JSON.stringify(r);verify(r,{fullRuntime});assert.equal(JSON.stringify(r),raw);
  const s=r.sections.find(x=>x.id==='mbti_contradiction');
  assert(s.bodyTopics.includes('energy')&&s.bodyTopics.includes('planning'));
  const count=r.sections.reduce((n,x)=>n+x.body.length,0);
  for(const html of fullRuntime.view(r))assert(html.includes(r.sections.length+'개 장 · 세부 풀이 '+count+'개'));
 }
 console.log(JSON.stringify({status:'pass',actualNormalDecodedRows:positive,negative,fullNormalRehearsals:2,normalRenderer:true,readableExport:true,rawImmutable:true,providerCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
