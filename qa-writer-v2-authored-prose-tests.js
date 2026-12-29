'use strict';
const assert=require('node:assert/strict');
const q=require('./qa-writer-v2-authored-prose');
const drafts={
 money94:{
  title:'같이 맡는 몫과 내가 책임질 비용',
  keyJudgment:'한 번의 지출과 계속되는 부담을 구별해서 살핍니다.',
  temperament:['매달 부담할 몫','태어난 시간을 놓고 보면, 전통 사주에서는 함께 나누어 맡는 몫이 매달 이어지는 부담의 범위를 제한하는 관계로 풀이합니다. 예를 들어 둘이 생활비를 나누어 내다가 뜻밖의 수리비가 생겼다고 해 봅시다. 이 풀이에서는 수리비 액수 자체보다 그 비용을 누가 맡느냐에 따라 매달 부담할 몫이 달라지는 지점을 살핍니다.'],
  strength:['맡은 돈의 용도','태어난 달에서는 자기 몫을 직접 맡는 일이 필요한 돈과 재료를 마련하는 범위를 제한하는 관계로 풀이합니다. 공동 수리를 한다면 다른 사람이 수리 용도로 보낸 돈과 내가 쓸 수 있는 돈을 구별하게 됩니다.']
 },
 money00:{
  title:'갑작스러운 일을 맡기 위한 준비',
  keyJudgment:'뜻밖의 요구와 그 일을 감당할 물품을 연결해 봅니다.',
  temperament:['맡을 일에 필요한 자원','태어난 시간에서는 돈이나 물품을 마련하는 뜻이 갑작스럽게 맡게 된 책임을 뒷받침하는 관계로 읽힙니다. 전통 풀이의 차이를 설명하기 위해 공동 수리비가 생긴 상황이라고 해 봅시다. 필요한 부품이나 비용을 마련할 길이 있는지가 새롭게 맡을 일을 감당하는 조건이 됩니다.'],
  strength:['계속 드는 비용과 이해할 자료','태어난 달에서는 매달 드는 비용이 낯선 자료를 이해하는 일을 제한하는 관계로 풀이합니다. 예를 들어 수리 정보를 따로 알아보는 동안 비용이 발생한다면, 어디까지 알아볼 수 있는지도 달라질 수 있겠지요.']
 },
 money64:{
  title:'공동 비용과 바깥에서 마련할 자원',
  keyJudgment:'함께 정한 분담이 장비를 마련하는 범위와 연결됩니다.',
  temperament:['공동 수리의 분담 범위','태어난 시간에서는 함께 쓰는 몫이 필요한 물품을 마련하는 일을 제한하는 관계로 풀이합니다. 예를 들어 공동 수리를 맡았다고 해 봅시다. 같은 공구를 빌리더라도 분담하기로 한 비용이 먼저 정해졌다면 각자가 마련할 물품의 범위도 달라질 수 있습니다.'],
  strength:['끝낸 일과 추가 책임','태어난 달에서는 결과물을 만드는 일이 갑작스럽게 맡게 된 책임을 제한하는 관계로 풀이합니다. 예를 들어 수리를 완료할 부분이 정해졌다면 새로 부탁받은 일까지 함께 마칠지를 따로 살핍니다.']
 }
};
async function candidate(fixture){
 const {binding}=await q.sourceContract(fixture);
 const d=drafts[fixture],paragraphs={};
 for(const [id,b] of Object.entries(binding.topics)){
  paragraphs[id]={label:d[id][0],text:d[id][1],refs:b.refs,scope:b.scope,condition:q.condition,limit:q.limit};
 }
 return {kind:'qa-authored-first-chapter-v2',binding,chapter:{title:d.title,keyJudgment:d.keyJudgment,paragraphs}};
}
async function run(){
 assert.equal(process.env.NODE_ENV,'test');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])assert(!Object.hasOwn(process.env,key));
 const saved=global.fetch;global.fetch=()=>{throw Error('QA_NETWORK_FORBIDDEN')};
 try{
  const accepted=[];
  for(const fixture of Object.keys(drafts)){
   const c=await candidate(fixture);
   const before=JSON.stringify(c),r=await q.screen(fixture,c);
   assert.equal(r.status,'screened-for-human-review',JSON.stringify(r.errors));
   assert.deepEqual(r.preserved,c.chapter);assert.equal(JSON.stringify(c),before);
   assert.equal(r.saleApproved,false);assert.equal(r.editorialApproved,false);
   assert.equal(r.independentValueApproved,false);
   assert.equal(Object.keys(r.preserved.paragraphs).length,2);
   assert.equal(r.preserved.paragraphs.strength.scope,'free-month-recap');
   accepted.push(c);
  }
  const base=accepted[0];
  const mutations=[
   c=>{c.binding.topics.temperament.direction='resource'},
   c=>{c.binding.topics.temperament.refs=accepted[1].binding.topics.temperament.refs},
   c=>{c.chapter.paragraphs.temperament.refs=accepted[1].chapter.paragraphs.temperament.refs},
   c=>{c.chapter.paragraphs.temperament.text='태어난 시간에서는 매달 이어지는 부담이 함께 나누어 맡는 몫을 제약하는 관계로 풀이합니다. 예를 들어 수리비를 가정합니다.'},
   c=>{c.chapter.paragraphs.temperament.text='가령 필요한 상황이라면 합리적인 판단을 하세요. 전통 사주 풀이입니다.'},
   c=>{c.chapter.paragraphs.temperament.text=accepted[1].chapter.paragraphs.temperament.text},
   c=>{c.chapter.paragraphs.strength.scope='paid'},
   c=>{c.chapter.paragraphs.temperament.condition='실제 수리비 발생'},
   c=>{c.chapter.paragraphs.temperament.limit='성공 확정'},
   c=>{c.chapter.paragraphs.temperament.text+=' natal.hour.hidden.己'},
   c=>{c.chapter.title='必勝'},
   c=>{c.chapter.keyJudgment='수입이 반드시 늘어납니다.'},
   c=>{c.chapter.paragraphs.temperament.text+=' 수입이 반드시 늘어납니다.'},
   c=>{c.chapter.paragraphs.temperament.text+=' 이번 달 수입이 크게 늘어납니다.'},
   c=>{c.chapter.paragraphs.temperament.text=c.chapter.paragraphs.temperament.text.replace('제한하는','제한하지 않는')},
   c=>{c.chapter.paragraphs.temperament.text='함께 나누어 맡는 몫이 매달 드는 비용을 제약하지 않는 관계로 읽습니다. 전통 풀이에서 가정한 상황입니다.'},
   c=>{c.chapter.paragraphs.temperament.unvalidated='임의 정보'},
   c=>{c.chapter.paragraphs.temperament.text+=' 전통 사주에서는 함께 나누어 맡는 몫이 매달 이어지는 부담의 범위를 제한하는 관계로 풀이합니다.'},
   c=>{delete c.chapter.paragraphs.strength},
   c=>{c.chapter.paragraphs.extra={}},
  ];
  for(const mutate of mutations){
   const c=structuredClone(base);mutate(c);
   const r=await q.screen('money94',c);
   assert.equal(r.status,'rejected',JSON.stringify(c));assert.equal(r.preserved,null);
  }
  assert.equal((await q.screen('money00',base)).status,'rejected');
  assert.equal((await q.screen('money94',null)).status,'rejected');
  await assert.rejects(()=>q.sourceContract('unknown'),/QA_FIXTURE_NOT_SUPPORTED/);
  let oldRaw='not-provided';
  if(process.argv[2]){
   // Optional original synthetic response from already-consumed QA. Never embed it in git.
   const raw=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'));
   const c=structuredClone(base),chapter=raw.chapters.saju_core;
   c.chapter.title=chapter.title;c.chapter.keyJudgment=chapter.keyJudgment;
   for(const id of ['temperament','strength']){
    const p=chapter.paragraphs[id];
    Object.assign(c.chapter.paragraphs[id],{label:p.label,text:p.text,refs:p.basis.refs});
   }
   const r=await q.screen('money94',c);
   assert.equal(r.status,'rejected');
   oldRaw='rejected';
  }
  const legacy=JSON.parse(require('node:child_process').execFileSync(process.execPath,['qa-current-money-first-chapter-comparison.js'],{
   cwd:__dirname,env:{PATH:process.env.PATH,HOME:'/tmp',NODE_ENV:'test'},encoding:'utf8'
  }));
  assert.equal(legacy.requestBytes,21135);
  assert.equal(legacy.requestSha256,'445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039');
  assert.equal(legacy.actualModelCalls,0);
  console.log(JSON.stringify({status:'QA_ONLY_HUMAN_REVIEW_REQUIRED',screened:accepted.length,mutations:mutations.length+2,oldRaw,legacyRequestHash:legacy.requestSha256,actualProviderCalls:0,saleApproved:false}));
 }finally{ global.fetch=saved; }
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={candidate};
