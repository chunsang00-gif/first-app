'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER)/.test(k)))throw Error('OFFLINE_ONLY');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),files=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
function render(r){const raw=JSON.stringify(r),w={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window:w,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
 for(const f of files)vm.runInNewContext(read(f),ctx,{filename:f});const gate=w.REPORT_RENDERER.render(r,target);A(gate.pass&&!gate.customerSaleApproved);A.equal(JSON.stringify(r),raw);return target.innerHTML;
}
const d=require('./qa-female1965-ready-reader.json'),old=require('./qa-q1-summary-old-controls.json');A.equal(d.actualModelCalls,0);A.equal(d.merchantCalls,0);A.equal(d.providerGenerated,false);A.equal(old.providerGenerated,false);
const fixtures=[['female65',d.report],['stress86',old.reports[0]]].map(([id,r])=>({id,html:render(r),raw:r.sections.find(s=>s.id==='mbti_contradiction').body[0]}));
const q=require('./qa-unlinked-buyer-question-money90.json'),qHtml=render(q),privateNotice=qHtml.match(/<aside class="report-question-guide" data-share-exclude[^>]*>([\s\S]*?)<\/aside>/);A(privateNotice&&privateNotice[1].includes(q.meta.readerDecision));
const css=[...read('index.html').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).concat(['result-dashboard.css'].map(read)).join('\n');
(async()=>{
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let captures=0,external=0,errors=0;const metrics=[];
 try{for(const width of [320,390])for(const f of fixtures){
 const bc=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
 try{await bc.route('**/*',r=>{external++;return r.abort()});const page=await bc.newPage();page.on('pageerror',()=>errors++);
 await page.setContent('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main class="screen active report-ready">'+f.html+'</main>');
 await page.evaluate(({notice})=>{const root=document.querySelector('#detail-mbti_contradiction');root.parentElement.replaceChildren(root);root.insertAdjacentHTML('beforeend',notice+'<details class="mbti-free-month-original" data-share-exclude><summary>private</summary><div>PRIVATE_CALCULATOR_SENTINEL</div></details><details class="unknown-private-fold"><summary>unknown</summary><p>UNKNOWN_FOLD_SENTINEL</p></details>');}, {notice:privateNotice[0]});
 await page.addScriptTag({content:read('share-export.js')});
 const out=await page.evaluate(async({raw,question})=>{
  const root=document.querySelector('#detail-mbti_contradiction'),source=root.querySelector('.mbti-free-month-original:not([data-share-exclude])'),snapshots=[],native=XMLSerializer.prototype.serializeToString;
  const before=source.open,srcText=source.textContent;
  XMLSerializer.prototype.serializeToString=function(n){const fold=n.querySelector('.mbti-free-month-original'),data=fold?.querySelector('div');snapshots.push({open:fold?.open,height:fold?.style.height,contentHeight:data?.style.height,rawExact:fold?.textContent===srcText,private:!!n.querySelector('[data-share-exclude]'),privateValue:n.textContent.includes('PRIVATE_CALCULATOR_SENTINEL'),unknownOpen:n.querySelector('.unknown-private-fold')?.open,unlinked:n.textContent.includes(question)});return native.call(this,n)};
  const size=async blob=>{const v=new DataView(await blob.arrayBuffer());return {png:v.getUint32(0)===0x89504e47,w:v.getUint32(16),h:v.getUint32(20)}};
  try{const first=await size(await window.REPORT_SHARE.capture(root)),full=await size(await window.REPORT_SHARE.capture(root,{fullReport:true}));return {before,after:source.open,original:srcText.replace(/\s+/g,'').includes(raw.replace(/\s+/g,'')),snapshots,first,full}}finally{XMLSerializer.prototype.serializeToString=native;}
 },{raw:f.raw,question:q.meta.readerDecision});
 A(!out.before&&!out.after&&out.original);A.equal(out.snapshots.length,2);A(out.snapshots.every(x=>x.rawExact&&!x.private&&!x.privateValue&&!x.unlinked&&!x.unknownOpen));A(!out.snapshots[0].open);A(out.snapshots[1].open,'full image omitted actual MBTI original '+f.id+' '+width);A.equal(out.snapshots[1].height,'auto');A.equal(out.snapshots[1].contentHeight,'auto');A(out.first.png&&out.full.png);A(out.full.h>out.first.h,JSON.stringify(out));captures+=2;metrics.push({id:f.id,width,first:out.first,full:out.full});
 }finally{await bc.close()}
 }}finally{await browser.close()}
 A.equal(external,0);A.equal(errors,0);A(read('share-export.js').includes('capture(sections[i],{fullReport:true})'));console.log(JSON.stringify({actual:2,captures,metrics,external,errors,provider:0,merchant:0,firstPageUnchanged:true,privateExcluded:true}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
