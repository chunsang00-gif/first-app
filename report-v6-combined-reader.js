'use strict';
// Separate 7/16 editorial preview; the original V6 7/12 and relationship
// expanded 7/14 editions remain untouched. No checkout or provider path.
const {isDeepStrictEqual:eq}=require('node:util');
const {createHash}=require('node:crypto');
const expanded=require('./report-v6-expanded-reader');
const mbti=require('./report-v6-mbti-authored');
const dimensions=require('./report-paid-mbti-dimension');
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chapter='mbti_contradiction';
const reviewedCandidate='c538a5c4568a97af3909c84352a61c874173bb7791ee1d5390e227b254721a77';
const reviewedResponse='aec7703b864c5bde202bf0b28ca54fd8f801358090bb99ea65eae4de744ef9eb';
function compose(packet,raw,annualRaw,relationshipRaw,mbtiRaw){
 try{
  const base=expanded.compose(packet,raw,annualRaw,relationshipRaw);
  const authored=mbti.compose(packet,mbtiRaw);
  if(!base||!authored||base.actualChapters!==7||base.actualTopics!==14||base.originalNativeEdition.actualTopics!==12||
     authored.id!==chapter||authored.editorialStatus!=='independent-native-review-pass-with-limits'||hash(authored)!==reviewedCandidate||authored.profileBinding!==hash(packet)||!eq(authored.topics.map(t=>t.id),['energy','planning'])||
     authored.saleApproved!==false||authored.verifiedDelivery!==false||authored.additionalPaidTopicCount!==0)return null;
  const response=mbti.sampleResponse(packet),paragraphs=response?.chapters?.[chapter]?.paragraphs;
  if(!paragraphs||hash(response)!==reviewedResponse||paragraphs.difference!==null||!paragraphs.agreement||
     (mbtiRaw!==undefined&&!eq(mbtiRaw,response)))return null;
  const canonical=authored.canonicalSection;
  if(!canonical||!eq(canonical.bodyTopics,['agreement','information','judgment','energy','planning']))return null;
  const old=base.chapters.find(c=>c.id===chapter);
  if(!old||!eq(old.topics.map(t=>t.id),['information','judgment']))return null;
  for(const t of old.topics){
   const locked=t.original.original, proof=dimensions.build(packet.person.mbti,t.id), extra=authored.lockedExisting[t.id], i=canonical.bodyTopics.indexOf(t.id);
   if(!extra||!eq(extra.original,paragraphs[t.id])||!eq(extra.proof,proof)||extra.decodedEvidence!==canonical.evidence[i]||canonical.body[i]!==locked.text||canonical.bodyLabels[i]!==locked.label||locked.proofKind!=='sourceOwnedMbtiDimension'||!proof||locked.sourceProofSha256!==hash(proof)||locked.bodySha256!==hash(locked.text)||
    !eq(paragraphs[t.id],{label:locked.label,text:locked.text,basis:{refs:locked.sourceRefs,interpretation:locked.interpretation,condition:locked.condition,limit:locked.limit}}))return null;
  }
  for(const t of authored.topics){
   const proof=dimensions.build(packet.person.mbti,t.id), i=canonical.bodyTopics.indexOf(t.id);
   if(canonical.body[i]!==t.original.text||canonical.bodyLabels[i]!==t.original.label||canonical.evidence[i]!==t.decodedEvidence||t.completedNormalSection!==false||!eq(t.proof,proof)||!eq(t.original,paragraphs[t.id])||!eq(t.original.basis.refs,['person.mbti'])||
      t.original.label!==t.title||t.original.text!==[...t.paragraphs,t.readerLimit].join(' ')||
      t.decodedEvidence!==t.id+': person.mbti / 해석: '+t.original.basis.interpretation+' / 조건: '+t.original.basis.condition+' / 한계: '+t.original.basis.limit)return null;
  }
  const catalog=structuredClone(base.catalogue),mbtiCat=catalog.find(c=>c.id===chapter);
  if(!mbtiCat||!eq(mbtiCat.topics.map(t=>[t.id,t.status]),[['agreement','omitted-unverified'],['difference','omitted-unverified'],['information','editorial-candidate'],['judgment','editorial-candidate'],['energy','omitted-unverified'],['planning','omitted-unverified']]))return null;
  for(const t of mbtiCat.topics)if(authored.topics.some(x=>x.id===t.id))t.status='editorial-candidate';
  const candidate={...old,summary:'직접 고르신 성격 유형은 ISFP입니다. 정보를 살피고 선택하는 일, 생각을 정리하고 계획을 세우는 방식을 차례로 살펴봅니다. 사주로 성격 유형을 정한 것은 아닙니다.',
   topics:[...old.topics,...authored.topics.map(t=>({id:t.id,title:t.title,paragraphs:[...t.paragraphs],question:t.question,original:t}))],
   basis:[...old.basis,...authored.topics.map(t=>t.readerLimit)]};
  const chapters=base.chapters.map(c=>c.id===chapter?candidate:c);
  if(catalog.flatMap(c=>c.topics).length!==35||catalog.flatMap(c=>c.topics).filter(t=>t.status==='editorial-candidate').length!==16||
      chapters.reduce((n,c)=>n+c.topics.length,0)!==16)return null;
  return {...base,kind:'v6-combined-reader-editorial-draft',originalExpandedEdition:base,mbtiEvidence:authored,mbtiCanonicalResponse:response,chapters,catalogue:catalog,actualTopics:16};
 }catch{return null;}
}
function render(packet,raw,annualRaw,relationshipRaw,mbtiRaw){
 const d=compose(packet,raw,annualRaw,relationshipRaw,mbtiRaw);if(!d)return null;
 const base=expanded.render(packet,raw,annualRaw,relationshipRaw);if(!base)return null;
 const index=d.chapters.findIndex(c=>c.id===chapter),c=d.chapters[index];
 const start=base.indexOf('<section id="reader-'+index+'">'),end=base.indexOf('</section>',start)+10,coverage=base.indexOf('<section><details><summary>전체 목표 12장 35항목');
 if(start<0||end<10||coverage<end||!base.includes('7장 14개 검토 항목'))return null;
 const section='<section id="reader-'+index+'"><small class="number">제 '+(index+1)+'장</small><h2>'+esc(c.title)+'</h2><p class="lead">'+esc(c.summary)+'</p>'+c.topics.map(t=>'<article><h3>'+esc(t.title)+'</h3>'+t.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+(t.question?'<aside><p>'+esc(t.question)+'</p></aside>':'')+'</article>').join('')+'<details><summary>풀이의 근거와 한계</summary>'+c.basis.map(p=>'<p>'+esc(p)+'</p>').join('')+'</details></section>';
 const status=d.catalogue.map(c=>'<li><strong>'+esc(c.label)+'</strong> <small>'+(c.status==='editorial-candidate'?'검토 중':'미작성')+'</small><ul>'+c.topics.map(t=>'<li>'+esc(t.label)+' <small>'+(t.status==='editorial-candidate'?'검토':'미작성')+'</small></li>').join('')+'</ul></li>').join('');
 return (base.slice(0,start)+section+base.slice(end,coverage)).replace('7장 14개 검토 항목','7장 16개 검토 항목')+'<section><details><summary>전체 목표 12장 35항목 · 작성 상태 확인</summary><p>16개 검토 원고와 19개 미작성 항목입니다. 아직 완성된 유료 보고서가 아닙니다.</p><ol>'+status+'</ol></details></section><footer>독립 유료 가치 검증과 출시 승인 전의 개발 원고입니다.</footer></main></body></html>';
}
module.exports={compose,render};
