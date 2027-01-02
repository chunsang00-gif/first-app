'use strict';
// Offline traditional topology only. No outcome, strength, transformation,
// dominance, relationship status, action recommendation or paid-value claim.
const req=require('node:module').createRequire(require('node:path').join(__dirname,'package.json'));
const F=req('./report-facts-node'), G=req('./report-analysis-guidance'), B=req('./report-fact-bindings'), R=req('./report-branch-relations');
const eq=require('node:util').isDeepStrictEqual, hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const START='2027-02-04 10:46:18', END='2028-02-04 16:31:13';
const sources={money:[
 'https://www.shidianguji.com/ens/book/SK1610/chapter/1kf5v6ol1xlid',
 'https://www.donglishuzhai.net/chapter/3718.html'
],relationship:[
 'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v6ol1z02t',
 'https://zh.wikisource.org/zh-hant/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83/%E5%8D%B7%E4%BA%8C'
]};
function proof(p,domain){
 try{
  if(!['money','relationship'].includes(domain))return null;
  const i=p?.calculationInput,f=p?.fortune;
  if(!i||i.birthCountry!=='KR'||i.unknownBirthTime!==false||p.status!=='ready'||p.targetYear.year!==2027||!eq(p,F.build(i,2027)))return null;
  const d=f.activeDecade,s=f.source;
  if(f.status!=='complete'||f.activeDecadeStatus!=='full-season-contained'||s.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||s.targetSeasonStartLocal!==START||s.targetSeasonEndLocalExclusive!==END||!d)return null;
  const rows=f.decades.filter(x=>x.startLocal<=START&&x.endLocalExclusive>=END);
  if(rows.length!==1||!eq(rows[0],d))return null;
  const task=G.preflight(p)['year_2027_'+domain].topicTasks;
  if(task.change.mode==='state-limits'||task.action.mode!=='state-limits'||task.action.evidencePresent!==false||task.action.allowedSourceRefs.length)return null;
  const base={domain,chart:p.chart,annual:p.targetYear.pillar,decade:{pillar:d.pillar,start:d.startLocal,endExclusive:d.endLocalExclusive,ref:'fortune.activeDecade'},sources:sources[domain],efficacyAssessed:false,relativeStrengthAssessed:false,transformationAssessed:false,priorityAssessed:false,actualOutcomePredicted:false,saleApproved:false};
  let graph;
  if(domain==='money'){
   const partners=['year','month','day','hour'].filter(k=>p.chart[k][0]==='丁');
   const b=B.build(p),annual=b.find(x=>x.id==='annual.stem'),natal=b.find(x=>x.id==='natal.month.stem');
   if(p.chart.day[0]!=='癸'||p.targetYear.pillar[0]!=='丁'||d.pillar[0]!=='壬'||d.stemTenGod!=='겁재'||!eq(partners,['month'])||annual.stem!=='丁'||annual.tenGod!=='편재'||natal.stem!=='丁'||natal.tenGod!=='편재')return null;
   if(task.change.allowedSourceRefs.includes('fortune.activeDecade')||task.change.allowedSourceRefs.includes(natal.id))return null;
   graph={type:'shared-partner-candidate-fork',nodes:[{ref:'annual.stem',stem:'丁'},{ref:natal.id,stem:'丁'},{ref:'fortune.activeDecade',stem:'壬'}],edges:[['annual.stem','fortune.activeDecade','paired-symbol-candidate'],[natal.id,'fortune.activeDecade','paired-symbol-candidate']],competitionEstablished:false,pairRealized:false,transformedElement:null};
  }else{
   if(p.chart.day[1]!=='午'||p.targetYear.pillar[1]!=='未'||d.pillar[1]!=='子')return null;
   const pairs=[R.pairRelations('午','未'),R.pairRelations('午','子'),R.pairRelations('子','未')];
   if(!eq(pairs,[['육합'],['충'],['해']]))return null;
   // First two pairs exist in traditional prior context; the third is a
   // separate position pair, not a new branch-combination strength ranking.
   graph={type:'complete-branch-pair-triangle',nodes:[{ref:'natal.day.branch',branch:'午'},{ref:'annual.branch',branch:'未'},{ref:'fortune.activeDecade',branch:'子'}],edges:[['natal.day.branch','annual.branch','육합'],['natal.day.branch','fortune.activeDecade','충'],['annual.branch','fortune.activeDecade','해']],additionalPositionPair:['annual.branch','fortune.activeDecade'],actualConflictEstablished:false};
  }
  const out={...base,graph};return {...out,binding:hash({input:i,out})};
 }catch{return null;}
}
function compose(p,domain,ctx){
 const q=proof(p,domain);
 const keys=domain==='money'?['binding','goal','recordStatus']:['binding','goal','recordStatus','safety','consent','willingness'];
 if(!q||!ctx||Object.getPrototypeOf(ctx)!==Object.prototype||Reflect.ownKeys(ctx).length!==keys.length)return null;
 for(const k of keys){let d=Object.getOwnPropertyDescriptor(ctx,k);if(!d?.enumerable||!Object.hasOwn(d,'value')||typeof d.value!=='string')return null;}
 if(ctx.binding!==q.binding||!['known','unknown','not-yet-recorded'].includes(ctx.recordStatus))return null;
 if(domain==='money'&&ctx.goal!=='separate-existing-and-new-budget-commitments')return null;
 if(domain==='relationship'&&(ctx.goal!=='compare-agreed-and-new-conditions'||ctx.safety!=='confirmed'||ctx.consent!=='confirmed'||ctx.willingness!=='confirmed'))return null;
 return {
  proof:q,
  traditional:domain==='money'?'전통 풀이에서는 태어난 달과 2027년에서 같은 짝의 후보가 계산되며, 긴 기간의 한 글자와 두 위치 모두 짝을 이루는 후보입니다. 실제로 어느 쪽과 짝이 되는지, 결과가 달라지는지는 이 자료로 판단하지 않습니다.':'태어난 날과 2027년, 태어난 날과 긴 기간을 비교한 두 관계 외에 긴 기간과 2027년 사이에도 전통 관계표의 별도 관계가 있습니다. 세 관계가 함께 있다는 것만 확인되며 갈등의 실제 발생이나 우선순위는 알 수 없습니다.',
  context:({known:'직접 선택한 목표에 필요한 기록을 확인했다고 말씀하셨습니다.','not-yet-recorded':'직접 선택한 목표에 필요한 기록을 아직 정리하지 않았다고 말씀하셨습니다.',unknown:'직접 선택한 목표에 필요한 기록은 확인되지 않았습니다.'})[ctx.recordStatus],
  question:domain==='money'?'이미 약속한 비용과 올해 새롭게 검토하는 비용을 구분해 두었나요?':'기존에 합의한 조건과 올해 바뀌길 원한다고 밝힌 조건은 어디까지 구별돼 있나요?',
  actualOutcomePredicted:false,actualActionRecommended:false,additionalPaidTopicCount:0,saleApproved:false
 };
}
module.exports={proof,compose};
