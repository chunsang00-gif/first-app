'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const domain=require('./report-v6-domain-writer-task');
const preview=require('./report-v6-editorial-preview');
const moneyStress=require('./report-v6-domain-writer-drafts-revised.json');
const career=require('./report-v6-writer-drafts-revised.json');
const data=[
 ['1996-05-25','08:20','ISFP',undefined,5,15],
 ['1994-10-15','02:20','ISFP','적금을 유지할지 대출을 상환할지 고민입니다.',4,11],
 ['1982-01-15','14:20','ENTJ',undefined,3,11],
 ['1986-08-15','14:20','ISFP','스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.',2,13],
 ['1964-01-15','14:20','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.',0,11]
];
const cases=[];
for(const [birthDate,birthTime,mbti,readerDecision,count,supported] of data){
 const p=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender:'male',mbti,readerDecision,name:'테스트 이름 비공개'},2027);
 const b=domain.build(p);assert(b);
 const written={...moneyStress[birthDate+' '+birthTime],...career[birthDate+' '+birthTime]};
 const authors=b.tasks.filter(t=>Object.hasOwn(written,t.chapter+'.'+t.topic)).map(t=>({chapter:t.chapter,topic:t.topic,taskBinding:t.taskBinding,authored:written[t.chapter+'.'+t.topic]}));
 const out=preview.compose(p,authors);assert(out);
 assert.equal(out.counts.catalogChapters,12);assert.equal(out.counts.catalogTopics,35);
 assert.equal(out.counts.supportedTasks,supported);
 assert.equal(out.counts.authoredTopics,count);assert.equal(out.counts.pendingTopics,count);
 assert.equal(out.counts.notAuthoredTopics,35-count);
 assert.equal(out.counts.supportedUnwrittenTopics,supported-count);
 assert.equal(Object.values(out.counts.statusCounts).reduce((a,n)=>a+n,0),35);
 assert.equal(out.counts.approvedTopics,0);assert.equal(out.saleApproved,false);assert.equal(out.verifiedDelivery,false);assert.equal(out.completedNormalReport,false);
 for(const r of out.chapters.flatMap(c=>c.rows)){
  assert(r.title&&r.reason);
  assert.equal(r.completedNormalTopic,false);assert.equal(r.coverageClaim,false);
  if(r.authored){
   assert.equal(r.editorialStatus,'awaiting-independent-semantic-language-review');
   assert.equal(r.sourceNotes.sources.length,2);
   assert.equal(r.sourceNotes.priorityAssessed,false);
   assert.equal(r.sourceNotes.realizedOutcome,false);
  }
 }
 const html=preview.render(p,authors);
 assert(html.includes('<html lang="ko">'));assert(html.includes('Content-Security-Policy'));
 assert(html.includes('전체 구성 목표 12장 · 35항목'));
 assert(html.includes('<details id="catalog-status">'));
 assert.equal((html.match(/class="draft"/g)||[]).length,count);
 const [visible,catalog]=html.split('<details id="catalog-status">');
 assert.equal((visible.match(/<section /g)||[]).length,out.counts.authoredChapters);
 assert.equal((catalog.match(/<section>/g)||[]).length,12);assert.equal((catalog.match(/<article>/g)||[]).length,35);
 for(const source of [html,JSON.stringify(out)])assert(!/natal\.|fortune\.|테스트 이름 비공개/.test(source));
 if(count)for(const a of authors)assert(html.includes(a.authored.title));
 if(birthDate==='1964-01-15'){
  assert(out.chapters.find(c=>c.chapter==='stress').rows.every(r=>r.status==='normal-topic-without-two-source-thesis'));
  assert.equal(out.chapters.find(c=>c.chapter==='stress').normalSelected,true);
 }
 cases.push({p,authors});
 console.log(birthDate,out.counts.authoredTopics,out.counts.supportedTasks);
}
const {p,authors}=cases[0],a=authors[0];
const invalid=[
 [a,a],[{...a,saleApproved:true}],[{...a,facts:{}}],
 [{...a,taskBinding:'0'.repeat(64)}],[{...a,chapter:'stress'}],
 [{...a,topic:'risk'}],[{...a,authored:{...a.authored,approved:true}}],
 [{...a,authored:{...a.authored,title:'가'.repeat(121)}}],
 [{...a,authored:{...a.authored,paragraphs:['가'.repeat(2401)]}}],
 [{...a,authored:{...a.authored,paragraphs:[]}}],
 [{...a,authored:{...a.authored,paragraphs:['natal.day.hidden.甲']}}],
 [{...a,authored:{...a.authored,title:'\u0000'}}],
 Array(36).fill(a),null,{},'bad'
];
for(const input of invalid)assert.equal(preview.compose(p,input),null);
for(const other of cases.slice(1))assert.equal(preview.compose(other.p,[a]),null);
let forged=structuredClone(p);forged.person.name='changed';assert.equal(preview.compose(forged,authors),null);
const badLanguage={...a,authored:{...a.authored,title:'<script>alert(1)</script>',paragraphs:['<img src=x onerror=alert(1)> 무조건 성공합니다.']}};
const escaped=preview.render(p,[badLanguage]);
assert(escaped.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
assert(!escaped.includes('<script>'));assert(!escaped.includes('<img'));
assert.equal(preview.compose(p,[badLanguage]).counts.pendingTopics,1); // not semantic approval
assert.equal(preview.compose(p,[badLanguage]).counts.approvedTopics,0);
console.log('Editorial preview: 5 actual profiles, 14 authored fixture cases and empty control; 12/35 status catalogue, exact pending counts, CSP/escape, cross-profile and invalid shape rejected');
// All supported positions across actual canonical registry profiles: every
// source note must use a concrete Korean birth-position label and meaning.
let mapped=0;
for (const [birthDate,birthTime,gender,mbti,readerDecision] of [
 ['1996-05-25','08:20','male','ISFP'],['1994-10-15','02:20','male','ISFP','적금을 유지할지 대출을 상환할지 고민입니다.'],
 ['1982-01-15','14:20','male','ENTJ'],['1973-01-15','02:20','female','ISFP'],['1994-09-05','20:20','male','ISFP'],
 ['1964-01-15','14:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.'],
 ['1986-08-15','14:20','male','ISFP','스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.'],
 ['1964-01-15','08:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.'],
 ['1964-10-15','02:20','male','ISFP','스트레스를 줄이고 휴식을 취할지 고민입니다.']
]){
 const packet=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender,mbti,readerDecision},2027);
 const tasks=domain.build(packet).tasks;
 const drafts=tasks.map(t=>({chapter:t.chapter,topic:t.topic,taskBinding:t.taskBinding,authored:{title:'검수용 시험 문장',paragraphs:['아직 편집하지 않은 원고'],question:'어떤 점을 살펴볼까요?',readerLimit:'실제 경험을 확인하지 않았습니다.'}}));
 const composed=preview.compose(packet,drafts);assert(composed);
 for(const r of composed.chapters.flatMap(c=>c.rows).filter(r=>r.authored)){
  assert(r.sourceNotes.relationship);
  for(const source of r.sourceNotes.sources){assert.match(source.position,/^태어난 (해|달|날|시간)의 (겉글자|안쪽 글자)$/);assert(source.meaning);mapped++;}
 }
}
assert.equal(mapped,98);
console.log('49 paired tasks: 98 reader-friendly source positions mapped without fallback');
// Novel author work must preserve the actual *stored* binding. Previous
// manuscript examples above were explicitly sample text rebound for the test
// profile; not independent identity or editorial verification.
const originalNovel=require('./report-v6-editorial-out-of-profile-drafts.json');
const revisedNovel=require('./report-v6-editorial-out-of-profile-drafts-revised.json');
assert.equal(originalNovel.profiles.length,3);assert.equal(revisedNovel.profiles.length,3);
let novelCount=0;
for(const [i,original] of originalNovel.profiles.entries()){
 const revised=revisedNovel.profiles[i];
 assert.deepEqual(revised.input,original.input);assert.equal(original.authors.length,1);assert.equal(revised.authors.length,1);
 const canonical=facts.build(original.input,2027);
 const [first]=original.authors,[second]=revised.authors;
 assert.equal(second.taskBinding,first.taskBinding);
 for(const row of [original,revised]){
  const result=preview.compose(canonical,row.authors);assert(result);
  assert.equal(result.counts.authoredTopics,1);assert.equal(result.counts.pendingTopics,1);assert.equal(result.counts.approvedTopics,0);
  assert.equal(result.saleApproved,false);assert.equal(result.verifiedDelivery,false);
  const rendered=result.chapters.flatMap(c=>c.rows).find(r=>r.authored);
  assert.equal(rendered.taskBinding,row.authors[0].taskBinding);
  assert.deepEqual(rendered.authored,row.authors[0].authored);
  assert.equal(rendered.editorialStatus,'awaiting-independent-semantic-language-review');
  const html=preview.render(canonical,row.authors);assert(html.includes(rendered.authored.title));
  for(const paragraph of rendered.authored.paragraphs)assert(html.includes(paragraph));
  for(const other of originalNovel.profiles.filter(x=>x!==original)){
   assert.equal(preview.compose(facts.build(other.input,2027),row.authors),null);
  }
  const changed=facts.build({...row.input,name:'changed'},2027);
  assert.equal(preview.compose(changed,row.authors),null);
  novelCount++;
 }
 assert.notEqual(preview.compose(canonical,original.authors).chapters.flatMap(c=>c.rows).find(r=>r.authored).candidateBinding,
  preview.compose(canonical,revised.authors).chapters.flatMap(c=>c.rows).find(r=>r.authored).candidateBinding);
}
assert.equal(novelCount,6);
console.log('Exact 3 original + 3 revised novel manuscript fixtures: stored bindings unchanged, cross-profile/name swaps rejected, actual body rendered pending');
