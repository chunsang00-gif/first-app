'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function actualMarkup(r){
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const context={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()};
 for(const path of paths)vm.runInNewContext(fs.readFileSync(__dirname+'/'+path,'utf8'),context,{filename:path});
 const snap=JSON.stringify(r),gate=win.REPORT_RENDERER.render(r,target);A(gate.pass);A.equal(JSON.stringify(r),snap);
 return target.innerHTML;
}
const allowed=new Set(['free-month-recap','report-source-fold','report-scope-details','mbti-free-month-original']);
const records=html=>[...html.matchAll(/<details\b([^>]*?)>([\s\S]*?)<\/details>/g)].map(([,attr,markup])=>({classes:(attr.match(/class="([^"]+)"/)?.[1]||'').split(/\s+/),open:/\bopen(?:[= ])?/.test(attr),markup})).filter(r=>r.classes.some(c=>allowed.has(c)));
// Isolated DOM/layout model for the capture pipeline. Actual report fold
// class/content comes from the normal decoder and renderer above. This is
// not a real browser screenshot; CI separately checks Chromium layout.
class Node{
 constructor(tagName,classes=[],text='',open=false){this.tagName=tagName.toUpperCase();this.classes=classes;this.text=text;this.open=open;this.children=[];this.style={};this.attrs={};}
 get parentElement(){return this.parent||null}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 prepend(n){n.parent=this;this.children.unshift(n)}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 cloneNode(deep){const n=new Node(this.tagName,[...this.classes],this.text,this.open);n.attrs={...this.attrs};n.style={...this.style};if(deep)n.append(...this.children.map(c=>c.cloneNode(true)));return n}
 matches(s){if(s==='*')return true;if(s==='[data-share-exclude]')return Object.hasOwn(this.attrs,'data-share-exclude');const m=/^(details)?\.([\w-]+)$/.exec(s);return !!m&&(!m[1]||this.tagName==='DETAILS')&&this.classes.includes(m[2]);}
 querySelectorAll(query){const sel=query.split(',').map(x=>x.trim()),out=[];const walk=n=>{for(const c of n.children){if(sel.some(s=>c.matches(s)))out.push(c);walk(c)}};walk(this);return out}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 setAttribute(k,v){this.attrs[k]=v;if(k==='open')this.open=true;if(k==='style'){for(const m of v.matchAll(/([a-z-]+):([^;]+);/g)){const key=m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());this.style[key]=m[2]}}}
 removeAttribute(k){delete this.attrs[k];if(k==='open')this.open=false}
 getBoundingClientRect(){let height=this.tagName==='DETAILS'&&!this.open?20:20+this.children.reduce((n,c)=>n+c.getBoundingClientRect().height,0);if(/^\d+px$/.test(this.style.height||''))height=parseInt(this.style.height,10);return {width:320,height}}
}
function details(rec){const d=new Node('details',rec.classes,'',rec.open);d.append(new Node('summary',[],'요약'),new Node('div',[] ,rec.markup));return d}
async function captureFixture(folds,unlinked=null,linked=null){
 const root=new Node('section',['detail-section']);const body=new Node('div',['detail-copy']);root.append(body);body.append(...folds.map(details));
 const privateFold=new Node('details',['report-source-fold'],'',false);privateFold.attrs['data-share-exclude']='';privateFold.append(new Node('summary',[],'private'),new Node('div',[],'PRIVATE_SENTINEL'));root.append(privateFold);
 const privateMbti=new Node('details',['mbti-free-month-original'],'',false);privateMbti.attrs['data-share-exclude']='';privateMbti.append(new Node('summary',[],'private'),new Node('div',[],'PRIVATE_MBTI_SENTINEL'));root.append(privateMbti);
 if(unlinked){const notice=new Node('aside',['report-question-guide'],unlinked);notice.attrs['data-share-exclude']='';root.append(notice);}
 if(linked)root.append(new Node('div',['reader-decision-note'],linked));
 const unknown=new Node('details',['unknown-private-fold'],'',false);unknown.append(new Node('summary',[],'unrecognized'),new Node('div',[],'UNKNOWN_SENTINEL'));root.append(unknown);
 const excluded=new Node('details',['chart-explanation'],'',false);excluded.append(new Node('div',[],'CHART_PRIVATE_SENTINEL'));root.append(excluded);
 const snapshots=[];
 const host=new Node('body');
 const document={body:host,fonts:{ready:Promise.resolve()},createElement(tag){
  if(tag==='canvas')return {getContext(){return {fillRect(){},scale(){},drawImage(){}}},toBlob(cb){cb(new Blob(['fake-png']))}};
  return new Node(tag);
 }};
 const getComputedStyle=n=>{const keys=['height','block-size','overflow'];const x=n.tagName==='DETAILS'&&!n.open?'20px':n.classes.includes('detail-copy')||n.classes.includes('detail-section')?'100px':'auto';keys.getPropertyValue=k=>k==='overflow'?'hidden':x;return keys};
 class Serializer{serializeToString(n){snapshots.push(n.cloneNode(true));return '<section>fixture</section>'}}
 class Image{set src(x){queueMicrotask(()=>this.onload())}}
 const ctx={window:{},document,getComputedStyle,XMLSerializer:Serializer,Image,Blob,URL,location:{href:'https://example.invalid/'},fetch:()=>{throw Error('NO_NETWORK')},console,encodeURIComponent,setTimeout};
 vm.runInNewContext(fs.readFileSync(__dirname+'/share-export.js','utf8'),ctx,{filename:'share-export.js'});
 const capture=ctx.window.REPORT_SHARE.capture;
 await capture(root);
 await capture(root,{fullReport:true});
 A.equal(snapshots.length,2);
 const [first,full]=snapshots;
 const relevant=n=>n.querySelectorAll('details.free-month-recap,details.report-source-fold,details.report-scope-details,details.mbti-free-month-original');
 A.equal(relevant(first).length,folds.length);A.equal(relevant(full).length,folds.length);
 for(const d of relevant(first))A.equal(d.open,false,'cover/default capture must preserve collapsed reader state');
 for(const d of relevant(full)){A.equal(d.open,true,'full-image capture omitted closed delivered report fold');A.equal(d.style.height,'auto','full-image clone must not retain collapsed height');A.equal(d.parentElement.style.blockSize,'auto','ancestor chapter wrapper cannot retain collapsed block size');}A.equal(full.style.blockSize,'auto');
 for(const n of relevant(root))A.equal(n.open,false,'live report must not be mutated');
 for(const n of [first,full]){
  A(!n.querySelector('[data-share-exclude]'));A(!n.querySelector('.chart-explanation'));A.equal(n.querySelector('details.unknown-private-fold').open,false);
  const text=[n,...n.querySelectorAll('*')].map(x=>x.text).join(' ');A(!text.includes('PRIVATE_SENTINEL'));A(!text.includes('PRIVATE_MBTI_SENTINEL'));
  if(unlinked)A(!text.includes(unlinked),'unlinked personal question must never enter share clone');
  if(linked)A(text.includes(linked),'do not silently remove previously visible linked buyer question from full share');
 }
 const src=fs.readFileSync(__dirname+'/share-export.js','utf8');A(src.includes('capture(sections[i],{fullReport:true})'),'Full ZIP/share must request full-report capture mode');
 return folds.length;
}

async function browserCapture(fixtures){
 const chrome=process.env.CHROME_PATH||'/usr/bin/chromium';
 if(require('node:child_process').spawnSync(chrome,['--version']).status!==0)throw Error('BROWSER_UNAVAILABLE');
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let captures=0;
 try{
  const css=fs.readFileSync(__dirname+'/result-dashboard.css','utf8');
  const source=fs.readFileSync(__dirname+'/share-export.js','utf8');
  for(const width of [320,390])for(const f of fixtures){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'});
   try{
    await context.route('**/*',r=>r.abort());
    const page=await context.newPage();
    await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0;font:15px sans-serif}#capture-fixture{box-sizing:border-box;width:100%;padding:12px;color:#222;background:white}'+css+'</style><section id="capture-fixture">'+f.fragments+'</section>');
    await page.addScriptTag({content:source});
    const info=await page.evaluate(async({question,linked})=>{
     const element=document.querySelector('#capture-fixture'),allowed='details.free-month-recap,details.report-source-fold,details.report-scope-details,details.mbti-free-month-original';
     const originals=[...element.querySelectorAll(allowed)],before=originals.map(d=>d.open),records=[];
     const native=XMLSerializer.prototype.serializeToString;
     XMLSerializer.prototype.serializeToString=function(node){
      records.push({folds:[...node.querySelectorAll(allowed)].map(d=>({open:d.open,height:d.style.height})),private:!!node.querySelector('[data-share-exclude]'),text:node.textContent});
      return native.call(this,node);
     };
     const size=async(blob)=>{const v=new DataView(await blob.arrayBuffer());return {png:v.getUint32(0)===0x89504e47,w:v.getUint32(16),h:v.getUint32(20)}};
     try{
      const first=await size(await window.REPORT_SHARE.capture(element));
      const full=await size(await window.REPORT_SHARE.capture(element,{fullReport:true}));
      return {before,after:originals.map(d=>d.open),records:records.map(r=>({folds:r.folds,private:r.private,unlinkedLeak:question?r.text.includes(question):false,linkedKept:linked?r.text.includes(linked):true})),first,full,overflow:document.documentElement.scrollWidth>innerWidth+1};
     }finally{XMLSerializer.prototype.serializeToString=native}
    },{question:f.question,linked:f.linked});
    A(info.before.length>0&&info.before.every(x=>!x));A.deepEqual(info.after,info.before);
    A.equal(info.records.length,2);A(info.records.every(r=>!r.private&&!r.unlinkedLeak&&r.linkedKept));
    A(info.records[0].folds.every(d=>!d.open));A(info.records[1].folds.every(d=>d.open&&d.height==='auto'));
    A(info.first.png&&info.full.png);A(info.full.h>info.first.h,JSON.stringify(info));A(!info.overflow);captures+=2;
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({browserVerified:true,widths:[320,390],captures,provider:0,merchant:0}));
}
(async()=>{
 const generic=await require('./qa-authored-generic-learning-full-rehearsal').rehearse('1964-09-15','02:20');
 const money=await require('./qa-authored-money94entp-full-rehearsal').rehearse();
 A.equal(generic.actualProviderCalls,0);A.equal(money.actualModelCalls,0);
 let actual=0,folds=0;const browserFixtures=[];
 for(const x of [generic,money]){
  const rs=records(actualMarkup(x.result.report));A(rs.some(r=>r.classes.includes('free-month-recap')));A(rs.some(r=>r.classes.includes('report-scope-details')));
  if(x===money)A(rs.some(r=>r.classes.includes('report-source-fold')));
  A(rs.every(r=>!r.open),'normal report folds begin collapsed');
  let linked=null;
  if(x===money){const html=actualMarkup(x.result.report);const note=html.match(/<div class="reader-decision-note">([\s\S]*?)<\/div>/);A(note&&note[1].includes(x.result.report.meta.readerDecision));linked=x.result.report.meta.readerDecision;}
  folds+=await captureFixture(rs,null,linked);actual++;
  const fragments=rs.map(r=>'<details class="'+r.classes.join(' ')+'">'+r.markup+'</details>').join('')+(linked?'<div class="reader-decision-note">'+linked.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</div>':'');
  browserFixtures.push({fragments,linked,question:null});
 }
 const unlinkedReport=require('./qa-unlinked-buyer-question-money90.json'),q=unlinkedReport.meta.readerDecision,html=actualMarkup(unlinkedReport);
 const privateNotice=html.match(/<aside class="report-question-guide" data-share-exclude[^>]*>([\s\S]*?)<\/aside>/);
 A(privateNotice&&privateNotice[1].includes(q));A.equal(html.split(q).length-1,1,'unlinked question should appear exactly once in the private share-excluded notice');
 const privateFolds=records(html);A(privateFolds.every(r=>!r.markup.includes(q)));
 folds+=await captureFixture(privateFolds,q);actual++;
 browserFixtures.push({fragments:privateFolds.map(r=>'<details class="'+r.classes.join(' ')+'">'+r.markup+'</details>').join('')+privateNotice[0],question:q,linked:null});
 console.log(JSON.stringify({actual,folds,defaultUnchanged:true,privateExcluded:true,unlinkedQuestionExcluded:true,rawImmutable:true,provider:0,merchant:0,browserVerified:false}));
 if(process.argv.includes('--browser'))await browserCapture(browserFixtures);
})().catch(e=>{console.error(e.stack);process.exitCode=1});
