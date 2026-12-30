'use strict';
// Read-only independent oracle: verified month boundaries and roles do not
// establish real-life outcomes or independently valuable paid interpretations.
const assert=require('node:assert/strict');
const {Solar,LunarUtil}=require('lunar-javascript');
assert.equal(require('lunar-javascript/package.json').version,'1.7.7');
const fact=require('./report-facts-node'),bindings=require('./report-fact-bindings');
const table=[
 ['2027-02-04 10:46:18','壬寅'],['2027-03-06 04:39:33','癸卯'],
 ['2027-04-05 09:17:31','甲辰'],['2027-05-06 02:25:12','乙巳'],
 ['2027-06-06 06:25:48','丙午'],['2027-07-07 16:37:03','丁未'],
 ['2027-08-08 02:26:46','戊申'],['2027-09-08 05:28:28','己酉'],
 ['2027-10-08 21:17:06','庚戌'],['2027-11-08 00:38:35','辛亥'],
 ['2027-12-07 17:37:41','壬子'],['2028-01-06 04:54:39','癸丑'],
 ['2028-02-04 16:31:13','甲寅']];
const stamp=s=>Date.parse(s.replace(' ','T')+'Z');
const local=ms=>new Date(ms).toISOString().slice(0,19).replace('T',' ');
function oracle(ms){
 const d=new Date(ms-3600000); // KST clock -> pinned UTC+8 ephemeris clock
 return Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()).getLunar().getMonthInGanZhiExact();
}
const stems='甲乙丙丁戊己庚辛壬癸';
const role=(day,other)=>{
 const a=stems.indexOf(day),b=stems.indexOf(other);
 const diff=(Math.floor(b/2)-Math.floor(a/2)+5)%5;
 return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][diff][(a%2===b%2)?0:1];
};
const zh={比肩:'비견',劫财:'겁재',食神:'식신',伤官:'상관',偏财:'편재',正财:'정재',七杀:'편관',正官:'정관',偏印:'편인',正印:'정인'};
for(const a of stems)for(const b of stems)assert.equal(role(a,b),zh[LunarUtil.SHI_SHEN[a+b]]);
const input=require('./qa-authored-money00-full-rehearsal').INPUT,packet=fact.build(input,2027);
const month=require('./qa-kst-2027-month-calendar'),feas=require('./qa-2027-month-role-feasibility');
const cal=month.build(packet);
assert.equal(cal.status,'ready');assert.equal(cal.periods.length,12);
for(let i=0;i<12;i++){
 const [start,pillar]=table[i],end=table[i+1][0];
 const r=cal.periods[i];assert.deepEqual([r.index,r.startLocal,r.endLocalExclusive,r.pillar],[i+1,start,end,pillar]);
 for(const point of [stamp(start),stamp(start)+1000,stamp(end)-1000]){
  assert.equal(oracle(point),pillar);
  assert.equal(month.locate(packet,{localTime:local(point),precision:'second'}).period.pillar,pillar);
 }
 assert.equal(oracle(stamp(end)),table[i+1][1]);
 const minute=month.locate(packet,{localTime:start.slice(0,16),precision:'minute'});
 assert.notEqual(minute.status,'ready','birth-minute-style uncertainty cannot choose boundary');
}
assert.notEqual(month.locate(packet,{localTime:local(stamp(table[0][0])-1000),precision:'second'}).status,'ready');
assert.notEqual(month.locate(packet,{localTime:table[12][0],precision:'second'}).status,'ready');
function check(p){
 const evaled=feas.inspect(p);assert.equal(evaled.status,'ready');
 assert.equal(evaled.monthlyRoles.length,12);
 const refs=bindings.build(p),known=new Set(refs.map(r=>r.id==='natal.day.stem'?'비견':r.tenGod));
 for(let i=0;i<12;i++){
  const s=evaled.monthlyRoles[i],expected=role(p.chart.day[0],table[i][1][0]);
  assert.equal(s.tenGod,expected);
  assert.equal(s.novelRelativeToNatalAnnual,!known.has(expected));
  assert.deepEqual([...s.existingSourceIds].sort(),refs.filter(r=>(r.id==='natal.day.stem'?'비견':r.tenGod)===expected).map(r=>r.id).sort());
 }
 return evaled;
}
const first=check(packet);assert.equal(first.monthlyRoles[2].tenGod,'상관');assert.equal(first.monthlyRoles[2].novelRelativeToNatalAnnual,true);
assert.equal(first.monthlyRoles[3].tenGod,'식신');assert.equal(first.monthlyRoles[3].novelRelativeToNatalAnnual,false);
assert.equal(packet.fortune.activeDecade,null);assert.equal(first.domains.money.strictFeasible,false);
assert.equal(first.domains.money.annualEligible,true);
const domains={money:['편재','정재','식신','상관'],career:['편관','정관','편인','정인']};
let profiles=0,strict=0,strictPrecharge=0;
for(const year of [1964,1970,1976,1982,1989,1994,2000])for(const mon of ['01','04','07','10'])for(const birthTime of ['02:20','08:20','14:20','20:20']){
 const p=fact.build({...input,birthDate:year+'-'+mon+'-15',birthTime},2027);
 const f=check(p);profiles++;
 for(const [name,types] of Object.entries(domains)){
  const d=f.domains[name];
  const novel=f.monthlyRoles.filter(m=>types.includes(m.tenGod)&&m.novelRelativeToNatalAnnual&&m.tenGod!==p.fortune.activeDecade?.stemTenGod).map(m=>m.index);
  assert.deepEqual(d.novelBeyondDecadeMonthIndices,novel);
  assert.deepEqual(d.novelSameDomainMonthIndices,f.monthlyRoles.filter(m=>types.includes(m.tenGod)&&m.novelRelativeToNatalAnnual).map(m=>m.index));
  const opposite=Boolean(d.annualRole&&p.fortune.activeDecade?.stemTenGod&&d.annualRole!==p.fortune.activeDecade.stemTenGod&&Math.floor(types.indexOf(d.annualRole)/2)===Math.floor(types.indexOf(p.fortune.activeDecade.stemTenGod)/2));
  assert.equal(d.sameFamilyOppositeDecade,opposite);
  const expected=Boolean(d.annualEligible&&p.fortune.activeDecade&&p.fortune.activeDecadeStatus==='full-season-contained'&&opposite&&novel.length);
  assert.equal(d.strictFeasible,expected);
  if(expected){strict++; if(require('./report-paid-core-precharge-value').inspect({...input,birthDate:year+'-'+mon+'-15',birthTime}).eligible)strictPrecharge++;
   assert.deepEqual([year,mon,birthTime,name],[1982,'01','08:20','career']);}
 }
}
assert.equal(profiles,112);assert.equal(strict,1);assert.equal(strictPrecharge,0);
for(const mutate of [
 p=>{p.chart.day='甲子';},p=>{p.facts.annualTenGods.stemTenGod='비견';},
 p=>{p.fortune.activeDecade={pillar:'癸卯',stemTenGod:'비견'};},
 p=>{p.calculationInput.birthCountry='US';},p=>{p.calculationInput.unknownBirthTime=true;}
]){const p=structuredClone(packet);mutate(p);assert.notEqual(feas.inspect(p).status,'ready');}
const oldInput=require('./qa-authored-money-full-rehearsal').INPUT;
assert.notEqual(month.build(fact.build(oldInput,2027)).status,'ready');
const hashResult=require('node:child_process').execFileSync(process.execPath,['qa-current-money-first-chapter-comparison.js'],{
 cwd:__dirname,env:{PATH:process.env.PATH,HOME:'/tmp',NODE_ENV:'test'},encoding:'utf8'
});
const hash=JSON.parse(hashResult);
assert.equal(hash.requestBytes,21135);assert.equal(hash.requestSha256,'445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039');
assert.equal(hash.actualModelCalls,0);
const offer=require('./report-checkout-offer').build(require('./qa-authored-money-full-rehearsal').INPUT);
assert.equal(offer.inputFingerprint,'ddff0c4dd0b2318a23157ef9a278ca9fc7759b687d977b465f710b4376d68355');
assert.equal(offer.digest,'ff172693512a816c193dd2201d1549774d6e4ebaeeeb6d8b5bc647b8563e995b');
const {digest,...oldOffer}=offer;oldOffer.candidateTopicUpperBound++;oldOffer.additionalTopicCandidateUpperBound++;
assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(oldOffer)).digest('hex'),
 '672959c1f196cdcae3049490a31ed5a656bac7e00bbb89f6f256640b26f4f615');
console.log('PASS independent month exact KST boundaries, 100 subtype pairs, 112 actual profiles; strict count',strict,'strict + precharge',strictPrecharge,'no sale or outcome claims');
