'use strict';
// Synthetic editorial fixture, never a delivery, payment or approved report.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const facts=require('./report-facts-node'),registry=require('./report-v6-typed-writer-task'),preview=require('./report-v6-editorial-preview');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1994-10-15',birthTime:'02:20',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
const hashes={
 'report-v6-domain-writer-drafts-revised.json':'6c815df520aeffec09a832401f6a8f1b9a6cfb10a0748226cc653cc3c4455d92',
 'report-v6-annual-integrated-drafts-revised.json':'0ef581244c3b22d20a03ecd80e112715ca7314007d54bc839da8bc7c7073900c',
 'report-v6-second-profile-chart-drafts.json':'087a6187e8451aacba51a8736ed7d169183951c7fe0f96ac85954b25f3e75888',
 'report-v6-second-profile-mbti-drafts.json':'4bdf21f1ec0ca007f30ceca8f34ccea87462383a06e43ed4adb8b1b0885e8f26',
 'report-v6-second-profile-chart-drafts-revised.json':'d8a591b61c918e97d974e8dc64bd8d9c5721a1b121cc70e1f1ec8e6b403d683f',
 'report-v6-second-profile-mbti-drafts-revised.json':'04662dd60c5989425fd4ca3c736d41cc4ec9ac37ed6d3fd2ae2b82888c3b4be2',
};
const bindings={'money.earning':'1afcaad5be658392e3f5ac3df9e174c492f27f6b7d3398100c663b79f81325dd','money.spending':'95217f3f5953cdbf541b1fc5e21d90a293225187a0cc46ae3a9a1d6258abe6c8'};
function read(file){
 const bytes=fs.readFileSync(path.join(__dirname,file));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hashes[file],file+' modified');
 return JSON.parse(bytes);
}
function rows(file){
 const v=read(file),profile=v.profiles.find(p=>p.input.birthDate===input.birthDate&&p.input.birthTime===input.birthTime);
 assert(profile);assert.deepEqual(profile.input,input);return profile.authors;
}
function build({revision='revised'}={}){
 assert(['original','revised'].includes(revision));
 const packet=facts.build(input,2027),task=registry.build(packet);assert(task);
 const oldMoney=read('report-v6-domain-writer-drafts-revised.json')[input.birthDate+' '+input.birthTime];
 const old=Object.entries(bindings).map(([id,taskBinding])=>{const [chapter,topic]=id.split('.');return {chapter,topic,taskBinding,authored:oldMoney[id]};});
 const annual=rows('report-v6-annual-integrated-drafts-revised.json');
 const originalChart=rows('report-v6-second-profile-chart-drafts.json'),originalMbti=rows('report-v6-second-profile-mbti-drafts.json');
 const chart=revision==='original'?originalChart:rows('report-v6-second-profile-chart-drafts-revised.json');
 const mbti=revision==='original'?originalMbti:rows('report-v6-second-profile-mbti-drafts-revised.json');
 const identity=a=>a.map(x=>[x.chapter,x.topic,x.taskBinding]);
 assert.deepEqual(identity(chart),identity(originalChart));assert.deepEqual(identity(mbti),identity(originalMbti));
 assert.equal(chart.length,4);assert.equal(mbti.length,4);assert.equal(annual.length,1);
 const authors=[...old,...annual,...chart,...mbti];assert.equal(authors.length,11);
 const keys=new Set();
 for(const a of authors){
  const key=a.chapter+'.'+a.topic;assert(!keys.has(key));keys.add(key);
  assert.equal(a.taskBinding,task.tasks.find(x=>x.chapter===a.chapter&&x.topic===a.topic)?.taskBinding,key+' stale binding');
 }
 assert.deepEqual([...keys].sort(),task.tasks.map(x=>x.chapter+'.'+x.topic).sort());
 const composed=preview.compose(packet,authors),html=preview.render(packet,authors);assert(composed&&html);
 return {input:structuredClone(input),authors,packet,composed,html,counts:composed.counts};
}
module.exports={build};
