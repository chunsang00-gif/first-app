'use strict';
// Separate editorial preview. The native V6 archive, manuscript and inputs
// remain frozen; this is not a provider, checkout, delivery or sale path.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const v6=require('./report-v6-native-reader');
const relationship=require('./report-v6-relationship-authored');
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function compose(packet,raw,annualRaw,relationshipRaw){
 try{
  const original=v6.compose(packet,raw,annualRaw);
  const extra=relationship.compose(packet,relationshipRaw);
  if(!original||!extra||extra.profileBinding!==hash(packet)||!eq(extra.topics.map(t=>t.id),['closeness','expression'])||
     extra.saleApproved!==false||extra.verifiedDelivery!==false||extra.additionalPaidTopicCount!==0||
     original.actualTopics!==12||original.actualChapters!==7)return null;
  const old=original.chapters.find(c=>c.id==='relationship');
  if(!old||!eq(old.topics.map(t=>t.id),['conflict']))return null;
  const locked=old.topics[0].original.original,added=extra.lockedConflict;
  if(!eq(added.original,{label:locked.label,text:locked.text,basis:{refs:locked.sourceRefs,interpretation:locked.interpretation,condition:locked.condition,limit:locked.limit}})||
     locked.bodySha256!==hash(added.original.text)||locked.sourceProofSha256!==hash(added.proof.thesis)||
     locked.proofKind!=='sourceOwnedNatalDayClash')return null;
  const cc=extra.canonicalSection,idx=cc.bodyTopics.indexOf('conflict');
  if(idx<0||cc.body[idx]!==locked.text||cc.bodyLabels[idx]!==locked.label||cc.evidence[idx]!==added.decodedEvidence||
     !eq(cc.bodyTopics,['closeness','expression','conflict']))return null;
  const catalog=structuredClone(original.catalogue),relcat=catalog.find(c=>c.id==='relationship');
  if(!relcat||!eq(relcat.topics.map(t=>[t.id,t.status]),[['closeness','omitted-unverified'],['expression','omitted-unverified'],['conflict','editorial-candidate'],['coordination','omitted-unverified']]))return null;
  for(const t of relcat.topics)if(extra.topics.some(x=>x.id===t.id))t.status='editorial-candidate';
  const candidate={...old,title:'가까운 사람과 함께 지내는 일',summary:'가까운 사람이라고 해서 부탁의 범위나 원하는 것이 늘 같지는 않습니다. 함께 하는 일, 서로의 의견, 뜻이 갈릴 때를 따로 살펴봅니다.',
   topics:[...extra.topics.map(t=>({id:t.id,title:t.title,paragraphs:[...t.paragraphs],question:t.question,original:t})),...old.topics],
   basis:[...extra.topics.map(t=>t.readerLimit),...old.basis]};
  const chapters=original.chapters.map(c=>c.id==='relationship'?candidate:c);
  if(catalog.flatMap(c=>c.topics).length!==35||catalog.flatMap(c=>c.topics).filter(t=>t.status==='editorial-candidate').length!==14||
     chapters.reduce((n,c)=>n+c.topics.length,0)!==14)return null;
  return {...original,kind:'v6-expanded-reader-editorial-draft',originalNativeEdition:original,relationshipEvidence:extra,chapters,catalogue:catalog,actualTopics:14};
 }catch{return null;}
}
function render(packet,raw,annualRaw,relationshipRaw){
 const d=compose(packet,raw,annualRaw,relationshipRaw);if(!d)return null;
 const base=v6.render(packet,raw,annualRaw);if(!base)return null;
 const index=d.chapters.findIndex(c=>c.id==='relationship'), c=d.chapters[index];
 const start=base.indexOf('<section id="reader-'+index+'">'),end=base.indexOf('</section>',start)+10;
 const coverage=base.indexOf('<section><details><summary>전체 목표 12장 35항목');
 if(start<0||end<10||coverage<end)return null;
 const section='<section id="reader-'+index+'"><small class="number">제 '+(index+1)+'장</small><h2>'+esc(c.title)+'</h2><p class="lead">'+esc(c.summary)+'</p>'+c.topics.map(t=>'<article><h3>'+esc(t.title)+'</h3>'+t.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+(t.question?'<aside><p>'+esc(t.question)+'</p></aside>':'')+'</article>').join('')+'<details><summary>풀이의 근거와 한계</summary>'+c.basis.map(p=>'<p>'+esc(p)+'</p>').join('')+'</details></section>';
 const status=d.catalogue.map(c=>'<li><strong>'+esc(c.label)+'</strong> <small>'+(c.status==='editorial-candidate'?'검토 중':'미작성')+'</small><ul>'+c.topics.map(t=>'<li>'+esc(t.label)+' <small>'+(t.status==='editorial-candidate'?'검토':'미작성')+'</small></li>').join('')+'</ul></li>').join('');
 const oldNav='<a href="#reader-'+index+'">'+esc(d.originalNativeEdition.chapters[index].title)+'</a>';
 if(!base.includes(oldNav)||!base.includes('7장 12개 검토 항목'))return null;
 return (base.slice(0,start)+section+base.slice(end,coverage)).replace(oldNav,'<a href="#reader-'+index+'">'+esc(c.title)+'</a>').replace('7장 12개 검토 항목','7장 14개 검토 항목')+'<section><details><summary>전체 목표 12장 35항목 · 작성 상태 확인</summary><p>14개 검토 원고와 21개 미작성 항목입니다. 아직 완성된 유료 보고서가 아닙니다.</p><ol>'+status+'</ol></details></section><footer>독립 유료 가치 검증과 출시 승인 전의 개발 원고입니다.</footer></main></body></html>';
}
module.exports={compose,render};
