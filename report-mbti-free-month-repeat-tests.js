'use strict';
// Four actual keyless normal reports. Reader projection only, no paid calls.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const files=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(n=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(n));
function render(report,enabled=true){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:fn=>fn()});
 for(const name of files){
  let s=fs.readFileSync(name,'utf8');
  if(!enabled&&name==='report-readable-export.js'){const k='function mbtiFreeMonthRepeatProjection(section,report,gate){';A.equal(s.split(k).length,2);s=s.replace(k,k+'return null;');}
  vm.runInContext(s,ctx,{filename:name});
 }
 const raw=JSON.stringify(report),gate=win.REPORT_RENDERER.render(report,target),saved=win.REPORT_READER_EXPORT.build(report),sec=report.sections.find(s=>s.id==='mbti_contradiction');
 A.equal(JSON.stringify(report),raw);
 return {win,gate,saved,live:target.innerHTML,view:win.REPORT_READER_EXPORT.mbtiFreeMonthRepeatProjection(sec,report,gate)};
}
function isolate(text,begin,end){const a=text.indexOf(begin),b=text.indexOf(end,a);A(a>=0&&b>a);return [text.slice(0,a),text.slice(a,b),text.slice(b)];}
function sec(r,id){return r.sections.find(s=>s.id===id);}
(()=>{
 const f65=require('./qa-female1965-ready-reader.json');
 const resources=require('./qa-native-hour-resource-reader-actual-fixtures.json');
 const controls=require('./qa-q1-summary-old-controls.json');
 for(const f of [f65,resources,controls]){A.equal(f.providerGenerated,false);A.equal(f.saleApproved,false);}
 A.equal(f65.actualModelCalls,0);A.equal(f65.merchantCalls,0);
 const sha=r=>crypto.createHash('sha256').update(JSON.stringify(r)).digest('hex');
 const fixtures=[
  ['f65',f65.report,'bdab60f4ae9d450eee465a6a6fc801d36299733346591ed1a08d1699cd8f1657'],
  ['95',resources.reports[0],'6e643b5db5ad25410d2c1d91f8a16a2286c142d922d0e126cb41866c0b85bd9e'],
  ['68',resources.reports[1],'3acf70062eeac237bb6a15e3ad663fbf2d2ab8286d32dfc943cfcd2a91144f76'],
  ['86',controls.reports[0],'e02c5d66fded0d7ffb9b1607d5ec498c32834530ea8194eecbafbba0e75c53d1']
 ];
 let negatives=0,reviewedPreserved=0;
 // Fixtures are prior actual normal keyless receipts, not regenerated here.
 for(const [id,r,expectedSha] of fixtures){
  A.equal(sha(r),expectedSha);
  const old=render(r,false),n=render(r);A(n.gate.pass);A.equal(n.gate.customerSaleApproved,false);A.equal(old.view,null);A(n.view,id);
  const t=n.view,liveId='topic-saju_core-'+t.target,savedId='part-'+(t.corePos+1)+'-topic-'+(t.target+1);
  const pos=r.sections.indexOf(sec(r,'mbti_contradiction'))+1;
  for(const [key,oldHtml,nextHtml,begin,end] of [[liveId,old.live,n.live,'id="detail-mbti_contradiction"','id="detail-'+r.sections[pos].id+'"'],[savedId,old.saved,n.saved,'<article id="part-'+pos+'">','<article id="part-'+(pos+1)+'">']]){
   const b=isolate(oldHtml,begin,end),a=isolate(nextHtml,begin,end);
   const focused='id="'+key+'" tabindex="-1"',unfocused='id="'+key+'"';
   A.equal(a[0].split(focused).length,2);A(!b[0].includes(focused));
   let prefix=a[0].replace(focused,unfocused);
   if(key===savedId){const printStyle='.mbti-free-month-original{margin:12px 0;overflow-wrap:anywhere}.mbti-free-month-original summary{font-size:15px;line-height:1.6;min-height:44px;cursor:pointer;padding:10px 0}.mbti-free-month-original summary:focus-visible,.mbti-free-month-link:focus-visible{outline:2px solid currentColor;outline-offset:3px}@media print{details.mbti-free-month-original::details-content{content-visibility:visible!important;display:block!important;height:auto!important;block-size:auto!important;overflow:visible!important}.mbti-free-month-original{break-inside:auto}.mbti-free-month-original summary{min-height:0}}';A.equal(prefix.split(printStyle).length,2);A(!b[0].includes(printStyle));prefix=prefix.replace(printStyle,'');}
   A.equal(b[0],prefix);A.equal(b[2],a[2]);A(!b[1].includes('mbti-free-month-repeat'));
   A(a[1].includes('href="#'+key+'"'));A(nextHtml.includes('id="'+key+'"'));A(a[1].includes(t.label));A(a[1].includes('기존 비교 풀이 원문 보기'));
   for(const p of t.originalText.split('\n\n'))A(a[1].includes(p));
  }
  // A previously reviewed comparison stays visible, before the raw-text fold.
  const lib=old.win.REPORT_READER_EXPORT,section=sec(r,'mbti_contradiction');
  const p=lib.genericLearningFinalReader(r,old.gate)?.topics?.mbti_contradiction||
   lib.mbtiMoneyContextProjection(section,r,old.gate)?.projection||
   lib.nativeMbtiRoleFamilyProjection(section,r,old.gate)||
   lib.mbtiReaderProjections(section,r).find(x=>x.index===t.index);
  if(p&&p.index===t.index&&!p.formatOnly){
   const html=lib.readerParagraphHtml(p.text,p.label,true);
   for(const h of [n.live,n.saved]){
    const start=h.indexOf('class="mbti-free-month-repeat"'),end=h.indexOf('class="mbti-free-month-original"',start);
    A(start>=0&&end>start);A(h.slice(start,end).includes(html),id+' existing reviewed projection');
   }
   reviewedPreserved++;
  }
  const count=r.meta.deliveryContract.actualTopicCount;
  A.equal((n.live.match(/id="topic-/g)||[]).length,count);A.equal((n.saved.match(/id="part-\d+-topic-/g)||[]).length,count);
  for(const change of [
   x=>x.meta.deliveryContract.saleApproved=true,x=>x.meta.mbti='모름',
   x=>x.meta.deliveryContract.actualTopicCount++,x=>x.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
   x=>sec(x,'mbti_contradiction').evidence[t.index]=sec(x,'mbti_contradiction').evidence[t.index].replace('person.mbti; ','person.mbti; person.mbti; '),
   x=>sec(x,'mbti_contradiction').evidence[t.index]=sec(x,'mbti_contradiction').evidence[t.index].replace('natal.month.','natal.day.'),
   x=>sec(x,'saju_core').evidence[t.target]=sec(x,'saju_core').evidence[t.target].replace('natal.month.stem','natal.day.stem'),
   x=>sec(x,'mbti_contradiction').evidence[t.index]=sec(x,'mbti_contradiction').evidence[t.index].replace(' / 해석: ',' / 삭제: '),
   x=>{const c=x.meta.chart,h=c.hour;delete c.hour;Object.setPrototypeOf(c,{hour:h});},
   x=>{const c=x.meta.chart,d=c.day;Object.defineProperty(c,'day',{enumerable:true,get(){return d;}});},
   x=>{const c=x.meta.chart,h=c.hour;Object.defineProperty(c,'hour',{enumerable:false,value:h});},
   x=>{const s=sec(x,'saju_core');s.evidence[t.target]=s.evidence[t.target].split(' / 해석: ')[0]+' / 해석:  / 조건:  / 한계: ';},
   x=>{const s=sec(x,'mbti_contradiction');s.evidence[t.index]=s.evidence[t.index].split(' / 해석: ')[0]+' / 해석: 위조 / 조건: 위조 / 한계: 위조';},
   x=>sec(x,'mbti_contradiction').body[t.index]='해당 근거와 무관한 임의 문장입니다.',
   x=>sec(x,'saju_core').body[t.target]='해당 근거와 무관한 임의 문장입니다.',
   x=>sec(x,'saju_core').bodyLabels[t.target]='위조한 제목',
   x=>sec(x,'mbti_contradiction').bodyLabels[t.index]='위조한 제목',

   x=>{const s=sec(x,'mbti_contradiction'),p=s.evidence[t.index].split(' / 해석: '),refs=p[0].slice('agreement: '.length).split('; ');s.evidence[t.index]='agreement: '+refs.reverse().join('; ')+' / 해석: '+p[1];}
  ]){const x=structuredClone(r);change(x);A.equal(n.win.REPORT_READER_EXPORT.mbtiFreeMonthRepeatProjection(sec(x,'mbti_contradiction'),x,n.gate),null,id+' '+change);negatives++;}
 }
 A(reviewedPreserved>0);
 console.log(JSON.stringify({actual:4,fixtureOnly:true,negatives,reviewedPreserved,liveAndSaved:true,rawImmutable:true,actualModelCalls:0,saleApproved:false}));
})();
