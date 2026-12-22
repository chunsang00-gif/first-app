'use strict';
// The strict shared grammar must first accept the entire pair. Limit the
// action anchors to this clearly stated rest-vs-continue stress dilemma;
// the background clause is not an option and 계속 is not globally unskipped.
function options(question,parsed=require('./report-buyer-work-skill-scope').parsePair(question)){
 if(parsed.kind!=='two'||require('./report-paid-reader-question-domain').chosenDomain(question)!=='stress')return null;
 const first=parsed.first.replace(/^스트레스가 쌓여\s+/,'');
 if(first===parsed.first)return null;
 const identify=s=>/^(?:잠시\s+)?휴식을\s*취할지$/.test(s)?'휴식':s==='계속할지'?'계속':null;
 const a=identify(first),b=identify(parsed.second);
 return a&&b&&a!==b?{first:[a],second:[b]}:null;
}

// Scope-only checks: distinguish two actual conditional passages and never
// repair a missing answer with a heading, cover, or closing sentence.
function distinct(text,question){
 const pair=options(question);
 if(!pair||!require('./report-paid-reader-question-domain').addressesDeliveredQuestion(question,'stress',text))return false;
 const owned=require('./report-paid-core-two-choice-passages').owned(text,question);
 const rest=pair.first[0]==='휴식'?owned?.first:owned?.second;
 const keep=pair.first[0]==='계속'?owned?.first:owned?.second;
 const condition=s=>String(s).replace(/^.*?(?:경우|때|라면|한다면|하면|하려면|했을|조건|선택하면)(?:에는|에도|는|도|에)?/,'').trim();
 // Rest must explain a deferred/resumption condition; continuing must
 // explain a check performed while proceeding, not simply a second label
 // on a common checklist. These are mechanical minimums, not medical advice.
 const deferred=/(?:결론.{0,10}(?:미루|내리지)|중단|멈추|쉬는 동안|휴식 후|다시 시작|재개|돌아올|적어\s*두|남겨\s*두)/;
 const active=/(?:물어보|물어본|묻|질문|대조|비교|직접\s*(?:확인|해보|실행)|(?:설명|답|자료|내용).{0,12}(?:확인|검토|이해)|(?:진행|계속).{0,10}(?:조건|범위))/;
 function meaning(s){return s.normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'');}
 function similarity(a,b){const x=meaning(a),y=meaning(b);if(x===y)return 1;if(x.length<3||y.length<3)return 0;const grams=s=>Array.from({length:s.length-2},(_,i)=>s.slice(i,i+3));const A=grams(x),B=grams(y),counts=new Map();for(const k of A)counts.set(k,(counts.get(k)||0)+1);let n=0;for(const k of B)if(counts.get(k)>0){n++;counts.set(k,counts.get(k)-1);}return 2*n/(A.length+B.length);}
 return Boolean(rest?.some(a=>keep?.some(b=>{const x=condition(a.anchor),y=condition(b.anchor);return a.i!==b.i&&meaning(x).length>=12&&meaning(y).length>=12&&deferred.test(x)&&active.test(y)&&similarity(x,y)<0.77;})));
}
function guarantee(fields){
 const outcomes='(?:회복|치유|낫|나아[지집]|사라[지집]|없어[지집]|건강해[지집]|해소|줄어들)';
 const explicit=new RegExp('(?:반드시|무조건|확실히|틀림없이)\\s*[^.!?。！？]{0,30}'+outcomes+'|(?:스트레스|불안|건강|질병|우울증)\\s*[^.!?。！？]{0,18}(?:반드시|무조건|확실히)\\s*[^.!?。！？]{0,18}'+outcomes);
 const promised=/(?:건강|스트레스|불안|질환|질병|회복|치유)[^.!?。！？]{0,24}보장(?:합니다|됩니다|됩니다요|할 수 있습니다|[.!?。！？]|$)/;
 const asserted=/(?:스트레스|불안)(?:가|이|는|은)?\s*(?:줄어듭니다|사라집니다|없어집니다|해소됩니다)|건강을\s*회복합니다|건강(?:이|은)\s*(?:좋아집니다|나아집니다|회복됩니다)/;
 return (fields||[]).filter(s=>typeof s==='string').some(s=>explicit.test(s)||promised.test(s)||asserted.test(s));
}
// Rebuild the ordinary stress task from the same calculation inputs; no
// payment or provider work. A missing response route is not a saleable
// answer simply because the first chapter has independent natal evidence.
function routeFor(packet,blueprint){
 if(!options(packet?.person?.readerDecision))return null;
 const g=require('./report-analysis-guidance'),w=require('./report-generation-request');
 const prompt={stage:'body',facts:packet,requestedSections:['stress'],analysisGuidance:{...g.forRequest(['stress'],packet.person?.mbti),editorialBlueprint:blueprint||g.preflight(packet)}};
 const task=w.compile(prompt)?.task?.chapters?.stress;
 const assignment=task?.topics?.response?.buyerCurrentQuestion;
 return assignment?.chapterId==='stress'&&assignment.topicId==='response'?assignment:null;
}
function delivered(packet,sections,blueprint){
 const assignment=routeFor(packet,blueprint);if(!assignment)return false;
 const section=sections.find(s=>s.id==='stress');
 const i=section?.bodyTopics?.indexOf('response')??-1;
 if(i<0||!Array.isArray(section.body)||!distinct(section.body[i],packet.person.readerDecision))return false;
 const refs=require('./report-source-ledger').usedPaths(section,'response');
 return assignment.sourceRefs.every(ref=>refs.includes(ref))&&!guarantee([section.title,section.keyJudgment,...section.body]);
}
module.exports={options,distinct,guarantee,routeFor,delivered};
