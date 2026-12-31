'use strict';
// Actual ordinary source-bound growth and contextual synthesis: offline only.
// No artifact dependency, model/network/merchant request or customer data.
const A=require('node:assert/strict'),R=x=>require('./'+x),{generate}=R('report-server-contract'),{callOpenAI}=R('server');
async function rehearse(reverseCase=false,withContext=false){
const INPUT=Object.freeze({calendar:'solar',birthDate:reverseCase?'1994-02-15':'1964-05-10',birthTime:reverseCase?'08:20':'02:20',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:withContext?(reverseCase?'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.':'기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.'):'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',...(withContext?{decisionContext:{currentWork:'출하 전 품질 검수',targetSkill:'지게차 실습'}}:{})});
const rows={saju_core:{temperament:{label:'끝낼 결과와 추가 부탁의 범위',text:'태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 안쪽 글자는 완성한 결과물을 내놓는 뜻이고 겉글자는 뜻밖의 요청에 대응하는 뜻입니다. 예를 들어 행사 안내판을 정해진 수량만큼 만들어야 하는 상황에서 다른 장소의 안내판까지 부탁받았다고 해 봅시다. 지금 완성해야 할 수량과 전달 날짜에 따라 추가로 맡을 수 있는 일이 달라질 수 있습니다. 실제로 그런 요청을 받았다는 뜻은 아닙니다.',refs:['natal.hour.stem','natal.hour.hidden.辛']}},relationship:{closeness:{label:'함께 참여하기로 한 몫과 새 부탁',text:'전통 사주에서 태어난 날의 두 뜻은 뜻밖의 부탁을 맡을 범위가 함께 참여할 몫에 제한을 두는 관계로 읽습니다. 가까운 두 사람이 동네 화단을 돌보기로 했다고 가정해 봅시다. 물을 주기로 한 사람에게 가지치기까지 부탁하려면 처음 정한 참여 범위와 새로 맡을 일을 따로 의논해야 합니다. 각자 맡은 몫만 정해 두었다고 새 부탁도 포함된 것은 아니고, 새 부탁에 대답했다고 원래 맡은 몫까지 바뀐 것도 아닙니다. 실제 관계나 상대의 마음을 알 수 없습니다.',refs:['natal.day.hidden.己','natal.day.hidden.乙']}}};
if(reverseCase){for(const k of Object.keys(rows))delete rows[k];rows.saju_core={temperament:{label:'결과를 마치는 일과 방법을 바꾸자는 제안',text:'태어난 시간의 겉글자와 안쪽 글자는 같은 성질입니다. 겉글자는 완성한 결과물을 내놓는 뜻이고 안쪽 글자는 익숙한 방식을 바꾸자고 제안하는 뜻입니다. 가령 집에서 사용할 책꽂이를 만들기로 했다면 언제까지 어떤 크기로 끝낼지와 칸을 만드는 방법을 바꿀지는 다른 문제입니다. 두 뜻 중 하나가 다른 하나를 돕거나 제한한다고 보지는 않습니다. 실제로 물건을 만든다는 뜻은 아닙니다.',refs:['natal.hour.stem','natal.hour.hidden.乙']}};rows.money={earning:{label:'일을 끝내 받은 돈과 다음 작업비',text:'태어난 해의 두 뜻 중 하나는 완성품을 전달하는 일이고 다른 하나는 반복해서 드는 비용을 관리하는 뜻입니다. 전통 사주에서는 첫 번째 뜻이 두 번째 뜻을 뒷받침하는 관계로 읽습니다. 결과물을 전하는 뜻은 태어난 해의 겉글자와 태어난 달의 안쪽 글자에 같은 글자로 확인되며, 더 강하다는 뜻은 아닙니다. 가령 옷 수선을 맡아 정해진 날짜에 건네고 대가를 받는 상황이라면, 어떤 수선을 끝낼지와 다음 수선에 사용할 실이나 바늘을 마련할 비용을 같이 살펴야 합니다. 마칠 수선만 정하면 다음 비용 계획이 빠지고, 비용만 정하면 어떤 수선을 끝내기로 했는지가 빠집니다. 실제로 수입을 얻거나 거래가 성사된다는 뜻은 아닙니다.',refs:['natal.year.stem','natal.year.hidden.丁','natal.month.hidden.甲']}};rows.career={workstyle:{label:'배워 둔 지침과 완성품 검사',text:'태어난 해의 두 뜻 중 설명이나 조언을 받아 배우는 뜻이 결과물을 내놓는 방식에 제한을 두는 관계로 풉니다. 결과물을 완성하는 뜻은 태어난 해의 겉글자와 태어난 달의 안쪽 글자에 같은 글자로 확인되며, 더 강하다는 뜻은 아닙니다. 가령 새 장비로 종이를 일정한 크기로 자르는 방법을 익혔다고 해 봅시다. 장비의 사용 지침과 끝내야 할 종이의 크기는 따로 확인해야 합니다. 지침만 확인하면 완료된 결과물과 검수 기준이 빠집니다. 반대로 결과물만 확인하면 확인된 지침을 참고할 근거가 빠집니다. 실제로 알맞은 크기의 종이가 만들어졌는지 따로 살펴야 합니다. 가상의 작업을 예로 든 것이며 실제 업무 능력이나 성과를 판단하지 않습니다.',refs:['natal.year.hidden.辛','natal.year.stem','natal.month.hidden.甲']}};rows.relationship={closeness:{label:'함께 참여하기로 한 몫과 새 부탁',text:'전통 사주에서 태어난 날의 두 뜻은 뜻밖의 부탁을 맡을 범위가 함께 참여할 몫에 제한을 두는 관계로 읽습니다. 가까운 두 사람이 동네 화단을 돌보기로 했다고 가정해 봅시다. 물을 주기로 한 사람에게 가지치기까지 부탁하려면 처음 정한 참여 범위와 새로 맡을 일을 따로 의논해야 합니다. 각자 맡은 몫만 정해 두었다고 새 부탁도 포함된 것은 아니고, 새 부탁에 대답했다고 원래 맡은 몫까지 바뀐 것도 아닙니다. 실제 관계나 상대의 마음을 알 수 없습니다.',refs:['natal.day.hidden.壬','natal.day.hidden.戊']}};}
const reverse=reverseCase;
rows.career??={};
rows.career.growth={label:'설명을 받아 배우기와 스스로 이해하기',refs:reverse?['natal.year.hidden.辛','natal.day.hidden.庚']:['natal.month.hidden.丙','natal.day.hidden.丁'],text:[
 '사주에서는 설명이나 도움을 받아 배우는 일과 낯선 자료를 스스로 이해하는 일을 서로 구별해서 봅니다. 어느 쪽이 더 강하다고 판단하는 풀이는 아닙니다.',
 '기존 일을 유지한다면 지금 하는 일에서 설명을 들으면 해결할 수 있는 부분과 설명을 들어도 혼자 판단하기 어려운 부분을 나눠 살펴보세요. 모르는 부분을 누구에게 물을 수 있는지, 그 답을 다음 작업에 적용할 수 있는지 확인할 수 있습니다.',
 '새로운 기술을 배울 경우에는 시범을 따라 할 기회뿐 아니라 처음 보는 연습 과제를 스스로 풀어 볼 수 있는지도 알아보세요. 왜 그렇게 풀었는지 설명한 뒤 익숙한 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 두 학습 조건을 따로 비교할 수 있습니다.',
 '가르침을 받는 기회와 스스로 이해하는 기회 중 어느 하나만으로 실제 학습 성과나 직업의 유불리를 판단할 수는 없습니다.'
 ].join('\n\n'),interpretation:'도움이나 설명을 받아 익히는 뜻과 낯선 내용을 스스로 이해하는 뜻을 같은 계열의 서로 다른 학습 질문으로 구별합니다. 어느 쪽도 다른 쪽을 돕거나 제약한다고 판단하지 않습니다.',condition:'기존 일을 유지할 경우 필요한 설명을 구할 수 있는지와 받은 답을 다음 작업에 적용할 수 있는지 살핍니다. 새로운 기술을 배울 경우 시범 학습과 처음 보는 연습을 스스로 해 본 뒤 이해 여부를 확인받을 수 있는지 살핍니다.',limit:'실제 업무와 배우려는 기술, 학습 성과나 직업의 유불리를 확인하지 않았습니다.'};
const finalBody=reverse?'기존 일을 유지할 경우에는 설명을 받아 해결할 부분과 스스로 이해할 부분을 나누어 확인하세요. 새로운 기술을 배우는 경우에는 시범을 보고 처음 보는 과제를 직접 풀 기회가 있는지 살펴보세요. 10년 풀이에서는 정해진 담당 업무와 승인 기준을 살핍니다. 새 기술을 익힌다고 기존의 승인 절차가 달라지지는 않습니다. 실제 업무와 학습 환경을 아직 모르므로 어느 쪽이 더 나은지는 정할 수 없습니다.':'기존 일을 유지할 경우에는 부족한 설명을 어디에서 구하고 받은 답을 다음 작업에 적용할 수 있을지 살펴보세요. 새로운 기술을 배우는 경우에는 시범을 익히고 처음 보는 과제를 혼자 풀어 이해한 내용이 맞는지 확인받을 기회가 있는지 알아보세요. 10년 풀이에서는 예상 밖 요청에 대응할 범위와 책임을 살핍니다. 새 역할을 맡는 일과 기술을 배우는 일은 별개입니다. 실제 업무와 학습 환경을 아직 모르므로 어느 쪽이 더 나은지는 정할 수 없습니다.';
const titles={saju_core:'태어난 정보에서 살펴보는 뜻',mbti_contradiction:'입력한 선호와 출생 풀이',money:'돈을 마련하고 관리하는 조건',career:'일과 책임 범위',relationship:'함께할 일의 조건',year_2027:'2027년 풀이의 뜻',year_2027_career:'2027년 일의 풀이'};
const judgments={saju_core:'출생 풀이의 서로 다른 뜻을 구별합니다.',mbti_contradiction:'입력한 선호와 출생 풀이의 뜻은 다른 자료입니다.',money:'돈을 마련하는 조건과 계속 관리하는 조건은 별개입니다.',career:'실제 업무의 기준과 책임 범위는 따로 확인해야 합니다.',relationship:'함께할 일을 준비하는 조건을 구별합니다.',year_2027:'해당 연도의 계산으로 실제 사건을 단정하지 않습니다.',year_2027_career:'출생 풀이와 해당 연도의 다른 뜻을 구별합니다.'};
function leaf(slot){return slot.anyOf?.find(x=>x.type==='object')?.properties||slot.properties}
function response(p,s){
 const result={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='body'){
  for(const [id,ch] of Object.entries(s.properties.chapters.properties)){
   const f=ch.properties,task=p.task.chapters[id],paragraphs={};for(const [topic,slot] of Object.entries(f.paragraphs.properties)){
    const x=leaf(slot),r=rows[id]?.[topic],force=!slot.anyOf?.some(z=>z.type==='null')||id==='career'&&topic==='change';
    if(!x||!force&&!r){paragraphs[topic]=null;continue}
    const b=x.basis.properties;const refs=id==='career'&&topic==='change'?(reverseCase?['fortune.activeDecade','natal.year.hidden.戊']:['fortune.activeDecade','natal.year.stem']):r?.refs??b.refs.items.enum;
    if(!x.label.enum&&!r||!x.text.enum&&!r||!Array.isArray(refs)||refs.length<1||(!r&&(!b.interpretation.enum||!b.condition.enum||!b.limit.enum))){throw Error('AUTHOR_MISSING:'+id+'.'+topic)}
    paragraphs[topic]={label:x.label.enum?.[0]||r.label,text:x.text.enum?.[0]||r.text,basis:{refs,interpretation:b.interpretation.enum?.[0]||r.interpretation||'두 출처의 전통적 의미를 구별합니다.',condition:b.condition.enum?.[0]||r.condition||'제시한 가상 상황에서만 비교합니다.',limit:b.limit.enum?.[0]||r.limit||'실제 사건을 예측하지 않습니다.'}}
   }
   result.chapters[id]={title:f.title.enum?.[0]||titles[id],keyJudgment:f.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs};
  }
 }else{
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  result.cover={headline:c.headline.enum?.[0]||'일과 배움에 관한 두 선택',description:c.description.enum?.[0]||'출생 때의 전통 풀이와 10년 동안의 풀이를 구별했습니다.',keywords:['업무 범위','새로운 배움','책임'],highlights:[{sectionId:'career',title:'일의 범위와 새 배움',description:'지금 맡고 있는 일과 새로 배울 내용을 따로 살폈습니다.'},{sectionId:'money',title:'돈의 조건',description:'필요한 돈과 쓰는 조건을 비교했습니다.'},{sectionId:'relationship',title:'관계의 조건',description:'함께할 일의 조건을 살폈습니다.'}]};
  result.finalJudgment={headline:f.headline.enum?.[0]||'기존 일과 새 기술을 비교할 때',body:f.body.enum?.[0]||[finalBody],strengths:f.strengths.enum?.[0]||['실제로 맡은 업무의 기준과 새 요청의 범위를 구별하는 관점'],watchouts:f.watchouts.enum?.[0]||['새 기술을 배웠다고 실제 역할과 책임 범위가 바뀌었다고 보지 않습니다.'],routines:[],closingQuestion:f.closingQuestion.enum?.[0]||'실제 하는 업무와 배우려는 기술, 필요한 지원과 시간을 알아야 구체적으로 비교할 수 있습니다.',afterClosingText:''};
 }
 return result;
}

 A.equal(process.env.NODE_ENV,'test');for(const k of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])A(!Object.hasOwn(process.env,k));
 const previous=global.fetch;let calls=0,requests=[],checkpoints=[];process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
 global.fetch=async(u,o)=>{A.equal(u,'https://api.openai.com/v1/responses');const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;calls++;A(calls<=10);const raw=response(p,s);requests.push({p,s,raw});return{ok:true,json:async()=>({output_text:JSON.stringify(raw)})}};
 const result=await generate(INPUT,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});return {input:INPUT,result,requests,checkpoints,calls,actualProviderCalls:0};
 }finally{global.fetch=previous;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;}
}
async function test(){
 const W=R('report-generation-request'),D=R('report-response-decoder'),P=R('report-provider-preflight'),wire=R('report-wire'),schema=R('report-schema.json'),domain=R('report-paid-reader-question-domain'),precharge=R('report-paid-core-precharge-value'),offer=R('report-checkout-offer'),native=R('report-paid-native-buyer-synthesis'),context=R('report-buyer-decision-context'),apply=R('report-buyer-decision-context-application');
 let positives=0,rawNeg=0,sourceNeg=0,preflightNeg=0,staleNeg=0,decadeNeg=0;
 for(const reverse of [false,true])for(const withContext of [false,true]){
  const x=await rehearse(reverse,withContext),r=x.result.report;A.equal(x.result.status,'ready');A.equal(x.actualProviderCalls,0);A.equal(r.meta.deliveryContract.actualTopicCount,10);A.equal(r.meta.deliveryContract.actualChapterCount,7);A.equal(r.meta.deliveryContract.saleApproved,false);A.equal(r.meta.deliveryContract.valueDisclosure.independentPaidValueApproved,false);A.equal(domain.locateDelivered(r).related.topicId,'growth');A.equal(offer.build(x.input).candidateTopicUpperBound,r.meta.deliveryContract.evidenceEligibleTopicUpperBound);A(precharge.inspect(x.input).eligible);
  const expected=reverse?['natal.year.hidden.辛','natal.day.hidden.庚']:['natal.month.hidden.丙','natal.day.hidden.丁'];
  const annual=r.meta.deliveryContract.valueDisclosure.sameNatalPairPriorTopics;A.deepEqual(annual,reverse?{}:{'year_2027_career.change':['career.growth']});
  let cursor=0;
  const rerun=await generate(x.input,p=>{const req=x.requests[cursor++],c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema));A.deepEqual(P.inspect(p,c,s),[]);
   if(p.requestedSections.includes('career')){const g=c.task.chapters.career.topics.growth.sourceOwnedNativeCareerGrowthReader;A.equal(g.requiredBuyerRoute,true);A.deepEqual(g.sourceRefs,expected);A.equal(s.properties.chapters.properties.career.properties.paragraphs.properties.growth.type,'object');
    const bad=structuredClone(req.raw);bad.chapters.career.paragraphs.growth=null;A.throws(()=>D.decode(bad,p));rawNeg++;
    const swap=structuredClone(req.raw);swap.chapters.career.paragraphs.growth.basis.refs.reverse();A.throws(()=>D.decode(swap,p));rawNeg++;
    if(withContext)A.deepEqual(apply.inspect({text:g.text},context.readerTask(x.input.decisionContext),x.input.readerDecision),[]);
    // Reuse the exact current ordinary career request, not a second mock
    // generation or a separate hand-built task. The natal role and 10-year
    // interval are independently recomputed, and every altered task/schema
    // is rejected before any provider call.
    const decadeReader=R('report-paid-career-decade-reading'),decade=decadeReader.candidate(p.facts);
    const task=c.task.chapters.career.topics.change;
    const expectedRefs=reverse?['fortune.activeDecade','natal.year.hidden.戊']:['fortune.activeDecade','natal.year.stem'];
    A(decade);A.deepEqual(task.sourceOwnedDecadeCareer,decade);A.deepEqual(decade.sourceRefs,expectedRefs);
    A.deepEqual([decade.natalSubtype,decade.decadeSubtype],reverse?['편관','정관']:['정관','편관']);
    A.equal(decade.decadeStartLocal,reverse?'2020-05-25 08:20:00':'2023-05-10 02:20:00');
    A.equal(decade.decadeEndLocalExclusive,reverse?'2030-05-25 08:20:00':'2033-05-10 02:20:00');
    A.deepEqual(c.source['fortune.activeDecade'],p.facts.fortune.activeDecade);
    A.deepEqual(c.source[expectedRefs[1]],R('report-fact-bindings').build(p.facts).find(row=>row.id===expectedRefs[1]));
    const fixed=decadeReader.canonicalCareerReader(decade),rawChange=req.raw.chapters.career.paragraphs.change,actualCareer=r.sections.find(s=>s.id==='career'),changeIndex=actualCareer.bodyTopics.indexOf('change');
    A(fixed);A(changeIndex>=0);A.deepEqual(rawChange.basis.refs,expectedRefs);
    A.equal(rawChange.basis.condition,decade.computedCondition);
    A.equal(rawChange.label,fixed.label);A.equal(rawChange.text,fixed.text);
    A.equal(rawChange.basis.interpretation,fixed.interpretation);A.equal(rawChange.basis.limit,fixed.limit);
    A.equal(actualCareer.body[changeIndex],fixed.text);A.equal(actualCareer.bodyLabels[changeIndex],fixed.label);
    A.deepEqual(R('report-source-ledger').usedPaths(actualCareer,'change'),expectedRefs);
    const slot=v=>v.properties.chapters.properties.career.properties.paragraphs.properties.change;
    const leaf=v=>slot(v).anyOf.find(z=>z.type==='object');
    A.deepEqual(slot(s).anyOf.map(z=>z.type),['object','null']);
    A.deepEqual(leaf(s).properties.basis.properties.refs.items.enum,[...W.allowedRefs(c,task,'career','change')]);
    for(const [mutate,denial] of [
     [v=>v.source['fortune.activeDecade'].startLocal='2001-01-01 00:00:00','career-decade-source-drift'],
     [v=>v.source['fortune.activeDecade'].stemTenGod='정재','career-decade-source-drift'],
     [v=>v.task.chapters.career.topics.change.sourceOwnedDecadeCareer.decadeSubtype='정재','career-decade-canonical-task-drift'],
     [v=>delete v.task.chapters.career.topics.change.sourceOwnedDecadeCareer,'career-decade-canonical-task-drift']
    ]){const b=structuredClone(c);mutate(b);A(P.inspect(p,b,s).includes(denial),denial);decadeNeg++;}
    for(const mutate of [
     v=>leaf(v).properties.basis.properties.refs.items.enum.push('person.mbti'),
     v=>leaf(v).properties.basis.properties.refs.items.enum.reverse(),
     v=>slot(v).anyOf.reverse(),
     v=>leaf(v).properties.basis.properties.refs.maxItems=1
    ]){const b=structuredClone(s);mutate(b);A(P.inspect(p,c,b).includes('career-decade-schema-drift'));decadeNeg++;}

   }
   if(p.stage==='synthesis'&&withContext){const candidate=c.task.sourceOwnedBuyerSynthesis;A.equal(p.paidNativeBuyerSynthesis,true);A.equal(candidate.contextualWorkSummary,true);A.equal(candidate.contextualDecadeProof.decadeSubtype,reverse?'정관':'편관');A.deepEqual(candidate.body,r.finalJudgment.body);A(candidate.body[0].includes('지도자의 감독 아래 안전하게'));A.equal(candidate.body[0].indexOf('출하 전 품질 검수')<candidate.body[0].indexOf('지게차 실습'),!reverse);A.deepEqual(apply.inspect({text:candidate.body.join(' ')},context.readerTask(x.input.decisionContext),x.input.readerDecision),[]);
    for(const mutate of [v=>v.body=['처음 보는 과제를 혼자 풀어 보세요.'],v=>v.closingQuestion='실제 하는 일과 배우려는 기술을 모릅니다.',v=>v.routines=[{trigger:'실습',action:'혼자 해 보기',reason:'연습'}],v=>v.afterClosingText='승진합니다.',v=>v.body=[v.body[0].replace('지게차 실습','제빵 실습')]]){const b=structuredClone(req.raw);mutate(b.finalJudgment);A.throws(()=>D.decode(b,p));rawNeg++;}
    for(const mutate of [v=>v.completedReport.sections.find(s=>s.id==='career').body[1]+=' 변조',v=>v.completedReport.sections.find(s=>s.id==='career').body[2]+=' 변조',v=>v.facts.person.decisionContext.targetSkill='다른 기술']){const b=structuredClone(p);mutate(b);A.throws(()=>native.build(b));sourceNeg++;}
    for(const mutate of [v=>v.task.sourceOwnedBuyerSynthesis.contextualDecadeProof.decadeSubtype='정재',v=>v.source['fortune.activeDecade'].startLocal='2000-01-01 00:00:00']){const b=structuredClone(c);mutate(b);let denied;try{denied=P.inspect(p,b,s)}catch{denied=['throw']};A(denied.length);preflightNeg++;}
   }
   return D.decode(req.raw,p);
  },()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true});A.equal(rerun.status,'ready');A.deepEqual(rerun.report,r);
  const old=structuredClone(x.checkpoints),h=old.find(b=>b.ids.includes('career')).sections.find(s=>s.id==='career'),i=h.bodyTopics.indexOf('growth');for(const k of ['bodyTopics','bodyLabels','body','evidence'])h[k].splice(i,1);let calls=0;await A.rejects(generate(x.input,()=>{calls++;throw Error('UNEXPECTED_PROVIDER')},()=>{},()=>{},old,{paidWholeNatalContext:true,enforceBuyerRoute:true}));A.equal(calls,0);staleNeg++;positives++;
 }
 A.equal(decadeNeg,32);
 console.log(JSON.stringify({actualNormalMockProfiles:positives,rawNeg,sourceNeg,preflightNeg,staleNeg,decadeNeg,actualProviderCalls:0,merchantCalls:0,saleApproved:false}));
}
if(require.main===module)test().catch(e=>{console.error(e.stack);process.exitCode=1});module.exports={rehearse,rehearseContext:reverse=>rehearse(reverse,true),test};
