'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const {QUESTION}=require('./report-paid-pressure-choice-conditions');
const {build}=require('./report-v6-buyer-pressure-context');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP',readerDecision:QUESTION};
const packet=facts.build(input,2027);
assert.equal(packet.status,'ready');
const A={committedWorkRemainingMinutes:240,requestedWorkMinutes:180,availableBeforeOriginalDeadlineMinutes:300,additionalAvailableIfRevisedMinutes:180,revisedDeadlineApproval:'confirmed',requestResponsibility:'unknown',refusalAgreement:'unknown',handover:'unknown'};
const B={...A,additionalAvailableIfRevisedMinutes:60,revisedDeadlineApproval:'declined',requestResponsibility:'outside',refusalAgreement:'confirmed',handover:'confirmed'};
const C={...A,committedWorkRemainingMinutes:null,additionalAvailableIfRevisedMinutes:null,revisedDeadlineApproval:'unknown',requestResponsibility:'within',refusalAgreement:'declined',handover:'not-confirmed'};
const text=(out,i)=>out.sections[i].paragraphs.join(' ');
const a=build(packet,A),b=build(packet,B),c=build(packet,C);
for(const result of [a,b,c]){
 assert(result);
 assert.deepEqual(Object.keys(result),['title','sections']);
 assert.equal(result.title,'직접 입력한 업무 조건으로 두 선택 비교 · 사주와 별개');
 assert.deepEqual(result.sections.map(x=>x.title),['마감 일정 조정','업무 요청 거절']);
 assert(result.sections.every(s=>Object.keys(s).length===2&&s.paragraphs.every(p=>typeof p==='string')));
 assert(!/(?:revisedDeadlineApproval|refusalAgreement|confirmed|declined|unknown|더 유리|더 낫|최선|정답)/.test(JSON.stringify(result)));
}
assert.match(text(a,0),/4시간.*3시간.*7시간/);
assert.match(text(a,0),/5시간.*3시간.*8시간/);
assert.match(text(a,0),/1시간.*남습니다/);
assert.match(text(a,0),/승인.*받았다고/);
assert.match(text(b,0),/7시간/);
assert.match(text(b,0),/6시간/);
assert.match(text(b,0),/1시간.*부족/);
assert.match(text(b,0),/승인.*받지 못했다고/);
for(const r of [a,b]){
 assert.match(text(r,1),/요청.*맡지 않게 된다는 가정/);
 assert.match(text(r,1),/4시간.*5시간.*1시간.*남습니다/);
}
assert.match(text(a,1),/책임 범위.*확인되지/);
assert.match(text(a,1),/맡지 않아도.*합의.*확인되지/);
assert.match(text(a,1),/인계.*확인되지/);
assert.match(text(b,1),/책임 범위 밖/);
assert.match(text(b,1),/맡지 않기로.*합의.*했다고/);
assert.match(text(b,1),/인계.*확인했다고/);
assert.match(text(c,0),/알 수 없/);
assert.match(text(c,1),/알 수 없/);
assert.match(text(c,1),/책임 범위 안/);
assert.match(text(c,1),/맡지 않기로.*합의.*하지 못했다고/);
assert.match(text(c,1),/인계.*확인하지 못했다고/);
assert(!/남습니다|부족합니다/.test(text(c,0)+text(c,1)));
const short=build(packet,{...B,availableBeforeOriginalDeadlineMinutes:100});
assert.match(text(short,0),/부족합니다/);
assert.match(text(short,1),/부족합니다/);
const exact=build(packet,{...A,committedWorkRemainingMinutes:0,requestedWorkMinutes:0,availableBeforeOriginalDeadlineMinutes:0,additionalAvailableIfRevisedMinutes:0,handover:'not-required-confirmed'});
assert.match(text(exact,0),/딱 맞습니다/);
assert.match(text(exact,1),/딱 맞습니다/);
assert.match(text(exact,1),/인계.*필요하지 않다고 확인/);
assert.deepEqual(build(facts.build({...input,birthDate:'1994-10-15',mbti:'ENTJ'},2027),A),a);
const wrong=facts.build({...input,readerDecision:'다른 질문입니다.'},2027);
assert.equal(build(wrong,A),null);
for(const key of ['person','calculationInput']){
 const bad=structuredClone(packet);bad[key].readerDecision+=' ';assert.equal(build(bad,A),null);
}
assert.equal(build({...packet,status:'blocked'},A),null);
let negatives=0;
for(const [key,val] of Object.entries(A)){
 const absent={...A};delete absent[key];assert.equal(build(packet,absent),null);negatives++;
 const notMinutes=[-1,10081,1.5,NaN,Infinity,'240',true,{},[],undefined,Number.MAX_SAFE_INTEGER+1];
 const notStatus=[null,'',true,1,{},[],undefined,'CONFIRMED',' confirmed','확인'];
 for(const invalid of typeof val==='number'?notMinutes:notStatus){assert.equal(build(packet,{...A,[key]:invalid}),null,key);negatives++;}
}
for(const invalid of [null,undefined,[],1,'',Object.create(A),{...A,saleApproved:true},{...A,extra:'<script>'}]){
 assert.equal(build(packet,invalid),null);negatives++;
}
assert.equal(build(packet,{...A,requestResponsibility:'confirmed'}),null);negatives++;
assert.equal(build(packet,{...A,handover:'declined'}),null);negatives++;
assert.equal(build(packet,{...A,revisedDeadlineApproval:'not-confirmed'}),null);negatives++;
assert.equal(build(packet,{...A,refusalAgreement:'not-required-confirmed'}),null);negatives++;
assert(build(packet,{...A,committedWorkRemainingMinutes:10080,requestedWorkMinutes:10080,availableBeforeOriginalDeadlineMinutes:10080,additionalAvailableIfRevisedMinutes:10080}));
console.log('PASS pressure context A/B/unknown/short/exact/different chart; '+negatives+' invalid controls');
