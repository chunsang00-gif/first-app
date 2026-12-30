'use strict';
// The reviewed native-reader manuscript applies to one exact offline editorial
// fixture only. It cannot serve arbitrary users or approve sale.
const crypto=require('node:crypto');
const v5=require('./report-v5-reader-edition');
const manuscript=require('./report-v6-native-manuscript.json');
const reviewedDigest='13dd4e8378230e770d20837c52f9a7b4d07c360631f3adb161f5f8ddc5c6a4e1';
// Content identity of the independently reviewed offline development draft.
const manuscriptDigest='da8526bf995ed2a2c44152132392e477e6eb788f6be8fc792d1c1360d2726d63';
function canonical(v){
 if(v===null||typeof v!=='object')return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
}
const digest=v=>crypto.createHash('sha256').update(canonical(v)).digest('hex');
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
function compose(packet,raw,annualRaw){
 try{
  if(digest(manuscript)!==manuscriptDigest)return null;
  const reviewed=v5.compose(packet,raw,annualRaw);
  if(!reviewed||digest([packet,raw,annualRaw,reviewed])!==reviewedDigest)return null;
  if(!nonempty(manuscript.title)||!Array.isArray(manuscript.summary)||!manuscript.summary.length||!manuscript.summary.every(nonempty)||manuscript.chapters.length!==reviewed.chapters.length)return null;
  const chapters=reviewed.chapters.map((c,i)=>{
   const m=manuscript.chapters[i];
   if(c.id!==m.id||!nonempty(m.title)||!nonempty(m.summary)||!Array.isArray(m.topics)||m.topics.length!==c.topics.length||!Array.isArray(m.basis)||!m.basis.length||!m.basis.every(nonempty))throw new Error('wrong chapter');
   return {id:c.id,title:m.title,summary:m.summary,basis:m.basis.slice(),original:c,
    topics:c.topics.map((t,j)=>{
     const mt=m.topics[j];
     if(t.id!==mt.id||!nonempty(mt.title)||!Array.isArray(mt.paragraphs)||!mt.paragraphs.length||!mt.paragraphs.every(nonempty))throw new Error('wrong topic');
     return {id:t.id,title:mt.title,paragraphs:mt.paragraphs.slice(),original:t};
    })
   };
  });
  return {...reviewed,kind:'v6-native-reader-editorial-draft',reviewedDigest,manuscriptDigest,title:manuscript.title,summary:manuscript.summary.slice(),originalEdition:reviewed,chapters};
 }catch{return null}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(packet,raw,annualRaw){
 const d=compose(packet,raw,annualRaw);if(!d)return null;
 const v5Html=v5.render(packet,raw,annualRaw);if(!v5Html)return null;
 const head=v5Html.slice(0,v5Html.indexOf('</head>')+7);
 const nav=d.chapters.map((c,i)=>'<li><a href="#reader-'+i+'">'+esc(c.title)+'</a></li>').join('');
 const sections=d.chapters.map((c,i)=>'<section id="reader-'+i+'"><small class="number">제 '+(i+1)+'장</small><h2>'+esc(c.title)+'</h2><p class="lead">'+esc(c.summary)+'</p>'+c.topics.map(t=>'<article><h3>'+esc(t.title)+'</h3>'+t.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</article>').join('')+(c.basis.length?'<details><summary>풀이의 근거와 한계</summary>'+c.basis.map(p=>'<p>'+esc(p)+'</p>').join('')+'</details>':'')+'</section>').join('');
 const coverage=v5Html.slice(v5Html.indexOf('<section><details><summary>전체 목표 12장 35항목'));
 if(!coverage.startsWith('<section>'))return null;
 return head+'<body><main><header><small>판매 승인 전 개발 원고 · '+d.actualChapters+'장 '+d.actualTopics+'개 검토 항목</small><h1>'+esc(d.title)+'</h1><p class="meta">출생일 '+esc(d.profile.birthDate)+' · '+esc(d.profile.birthTime)+' · 입력 성격 유형 '+esc(d.profile.mbti)+'</p>'+d.summary.map((s,i)=>'<p'+(i===0?' class="lead"':'')+'>'+esc(s)+'</p>').join('')+'</header><nav aria-label="보고서 목차"><h2>이 원고에서 읽을 수 있는 내용</h2><ol>'+nav+'</ol></nav>'+sections+coverage;
}
module.exports={compose,render};
