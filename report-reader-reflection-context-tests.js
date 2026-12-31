'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),r=require('./report-reader-reflection-context');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const base={calendar:'solar',birthDate:'2000-05-11',birthTime:'14:20',mbti:'ISFP',readerDecision:'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.'};
const c={kind:r.KIND,mbtiTraining:{commonTiming:'fixed',first:{procedure:'known',understanding:'own'},second:{procedure:'unclear',understanding:'help'}},decisionFollowthrough:{chosen:'learn-skill',metric:'reviewable-practice-items',total:5,threshold:3,observed:2,criterionSetBeforeObservation:true},annualGoal:{kind:'annual-career-instruction-clarification-v1',goal:'work-instruction-clarification',guidanceStatus:'confirmed'}};
const input={...base,[r.KEY]:c};
A.strictEqual(r.normalizedInput(base),base);A.equal(hash(r.normalizedInput(base)),hash(base));A.equal(r.fromInput(base),undefined);
A.deepEqual(r.fromInput(input),c);A.notEqual(hash(r.normalizedInput(input)),hash(base));
const swapped={...base,[r.KEY]:{annualGoal:{guidanceStatus:'confirmed',goal:'work-instruction-clarification',kind:'annual-career-instruction-clarification-v1'},decisionFollowthrough:Object.fromEntries(Object.entries(c.decisionFollowthrough).reverse()),mbtiTraining:{second:{understanding:'help',procedure:'unclear'},first:{understanding:'own',procedure:'known'},commonTiming:'fixed'},kind:r.KIND}};
A.equal(hash(r.normalizedInput(input)),hash(r.normalizedInput(swapped)));
const changed=structuredClone(input);changed[r.KEY].mbtiTraining.first.procedure='unclear';A.notEqual(hash(r.normalizedInput(changed)),hash(r.normalizedInput(input)));
const missing=structuredClone(input);missing[r.KEY].decisionFollowthrough.observed=null;
A.equal(r.readyFlags(missing).followthroughObservationProvided,false);const unknown=structuredClone(input);unknown[r.KEY].annualGoal.guidanceStatus='unknown';A.equal(r.readyFlags(unknown).annualGuidanceObservationProvided,false);A.equal(r.readyFlags(input).annualGuidanceObservationProvided,true);A.equal(r.readyFlags(input).additionalPaidTopicCount,0);
let negative=0;
for(const edit of [
 x=>x[r.KEY]=null,x=>x[r.KEY]=undefined,x=>x[r.KEY]={kind:r.KIND},x=>x[r.KEY].kind='v2',x=>x[r.KEY].extra='x',x=>x[r.KEY].mbtiTraining.first.procedure='unknown',
 x=>x[r.KEY].mbtiTraining.second.understanding='other',x=>delete x[r.KEY].mbtiTraining.first,x=>x[r.KEY].mbtiTraining.extra=1,x=>x[r.KEY].mbtiTraining.first.freeText='사적인 내용',
 x=>x.mbti='모름',x=>x.readerDecision='다른 고민',x=>x[r.KEY].decisionFollowthrough.chosen='keep-work',x=>x[r.KEY].decisionFollowthrough.metric='salary',
 x=>x[r.KEY].decisionFollowthrough.total=0,x=>x[r.KEY].decisionFollowthrough.total=101,x=>x[r.KEY].decisionFollowthrough.threshold=6,
 x=>x[r.KEY].decisionFollowthrough.observed=-1,x=>x[r.KEY].decisionFollowthrough.observed=-0,x=>x[r.KEY].decisionFollowthrough.observed=1.5,x=>x[r.KEY].decisionFollowthrough.observed=6,
 x=>x[r.KEY].decisionFollowthrough.criterionSetBeforeObservation=false,x=>delete x[r.KEY].decisionFollowthrough.observed,
 x=>x[r.KEY].decisionFollowthrough.binding='forged',x=>{Object.defineProperty(x[r.KEY].mbtiTraining,'first',{enumerable:true,get(){throw Error('getter invoked')}})},
 x=>{const y=x[r.KEY];delete x[r.KEY];Object.setPrototypeOf(x,{[r.KEY]:y})},
 x=>Object.defineProperty(x,r.KEY,{enumerable:true,get(){throw Error('getter invoked')}}),
 x=>Object.defineProperty(x[r.KEY].mbtiTraining.first,'hidden',{value:1}),
 x=>x[r.KEY].annualGoal=null,x=>x[r.KEY].annualGoal.kind='v2',x=>x[r.KEY].annualGoal.goal='salary',x=>x[r.KEY].annualGoal.guidanceStatus='guess',x=>delete x[r.KEY].annualGoal.guidanceStatus,x=>x[r.KEY].annualGoal.secret='text'
]){const x=structuredClone(input);edit(x);A.throws(()=>r.fromInput(x),/^Error: READER_REFLECTION_/);negative++;}
A(Object.isFrozen(r.fromInput(input).mbtiTraining.first));A.deepEqual(input[r.KEY],c);
console.log(JSON.stringify({positive:5,negative,noMarkerByteExact:true,canonicalMarkerOrder:true,sourceVerified:false,additionalPaidTopicCount:0,saleApproved:false}));
