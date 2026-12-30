'use strict';
// Execute actual wizard and free-result UI in a minimal local DOM harness.
// Real calculation and coverage builder, artificial delayed response, no network.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const state=require('./free-calculation-state'),planApi=require('./report-annual-personal-plan');
const html=fs.readFileSync('index.html','utf8'),live=fs.readFileSync('live-report-ui.js','utf8');
const marker='<script>(()=>{let step=1,verifiedStepOne=null,resultRenderSeq=0;',start=html.lastIndexOf(marker);assert(start>0);
const wizard=html.slice(start+'<script>'.length,html.indexOf('</script>',start));
function el(id,value=''){
 const classes=new Set(),listeners={},attrs={};
 return {id,value,checked:false,disabled:false,innerHTML:'',textContent:'',style:{},dataset:{},listeners,
  classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k),toggle(k,on){if(on===undefined?!classes.has(k):on)classes.add(k);else classes.delete(k);return classes.has(k)}},
  addEventListener(k,f){listeners[k]=f},setAttribute(k,v){attrs[k]=String(v)},removeAttribute(k){delete attrs[k]},getAttribute(k){return attrs[k]??null},focus(){},scrollIntoView(){},
  closest(){return this},querySelector(){return null},querySelectorAll(){return []}};
}
const ids=['inputError','birthYear','birthMonth','birthDay','time','city','birthCountry','name','mbti','unknownTime','leapMonth','readerDecision','bar','prev','next','actions','reportTitle','reportMeta','reportBody','summary','coverageBackToInput','returnFromCoverageError','annualPersonalPlanOption',...state.PLAN_IDS];
const els=Object.fromEntries(ids.map(id=>[id,el(id)]));
for(const [id,value] of Object.entries({birthYear:'1994',birthMonth:'10',birthDay:'15',time:'02:20',city:'서울',birthCountry:'KR',name:'모의',mbti:'ISFP'}))els[id].value=value;
const screens=[1,2,3].map(i=>{const e=el('screen'+i);e.dataset.step=String(i);return e});
const find=s=>s.startsWith('#')?els[s.slice(1)]||null:s==='[data-choice="gender"] .chip.on'?{dataset:{v:'male'}}:s==='[data-choice="calendar"] .chip.on'?{dataset:{v:'solar'}}:null;
let calcPosts=[],coveragePosts=[],merchantMounts=0,delay=null,release=null;
const events={},scheduled=[],alerts=[];
const ctx={window:null,console,Date,JSON,Promise,Array,Set,Map,Object,Math,Number,
 document:{getElementById:id=>els[id]||null,querySelector:find,querySelectorAll:s=>s==='.screen'?screens:[],addEventListener(k,f){(events[k]??=[]).push(f)}},
 sessionStorage:{getItem(){return null},setItem(){throw Error('unexpected storage write')},removeItem(){}},
 BIRTH_DAY_OPTIONS:{maxDays:require('./birth-day-options').maxDays},FREE_CALCULATION_STATE:state,REPORT_ANNUAL_PERSONAL_PLAN:planApi,
 setTimeout(f){scheduled.push(f);return scheduled.length},setInterval(){return 1},clearInterval(){},clearTimeout(){},scrollTo(){},alert:s=>alerts.push(s),
 fetch:async(url,opts)=>{assert.equal(url,'/api/calculate');const data=JSON.parse(opts.body);calcPosts.push(data);
  if(delay){const p=delay;delay=null;await p}
  const result=require('./report-facts-node').build(data,2027);return {ok:true,json:async()=>result};
 },
 CHARACTER_ASSETS:{state:()=>'<span>상태</span>'},
 REPORT_API:{elapsedSeconds:x=>x,timingText:()=> '테스트',progress:null,
  async coverage(input){coveragePosts.push(structuredClone(input));const api=require('./report-product-coverage');return api.purchasePreview(api.calculate(input));},
  async resume(){return {status:'missing'}}},
 REPORT_CHECKOUT_UI:{async mount(){merchantMounts++;throw Error('annual preview must not mount checkout')}}
};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(live,ctx);vm.runInContext(wizard,ctx);
const plan={project:'photo-album',targetDate:'2027-09-15',oneTimeCostWon:100000,monthlyCostWon:20000,months:4,budgetCapWon:200000};
const active=i=>screens[i-1].classList.contains('active');
function set(id,v){els[id].value=String(v);for(const fn of events.input||[])fn({target:els[id]});}
(async()=>{
 assert(active(1));for(const id of state.PLAN_IDS)assert.equal(els[id].value,'');
 set('annualPlan-project',plan.project);await els.next.onclick();assert.equal(calcPosts.length,0);assert(active(1));assert.match(els.inputError.textContent,/여섯 가지/);
 for(const [k,v] of Object.entries(plan))set('annualPlan-'+k,v);
 delay=new Promise(r=>release=r);const pending=els.next.onclick();assert.equal(calcPosts.length,1);
 set('annualPlan-budgetCapWon',200001);set('annualPlan-budgetCapWon',200000);release();await pending;
 assert(active(1));assert.equal(calcPosts.length,1);assert(alerts.some(s=>s.includes('입력 정보가 변경되었습니다')));
 await els.next.onclick();assert(active(2));assert.equal(calcPosts.length,2);assert.deepEqual(calcPosts[1].annualPersonalPlan,plan);
 assert.match(els.summary.innerHTML,/사진 앨범 만들기/);
 els.prev.onclick();await els.next.onclick();assert(active(2));assert.equal(calcPosts.length,2);
 els.prev.onclick();set('annualPlan-budgetCapWon',170000);await els.next.onclick();assert(active(2));assert.equal(calcPosts.length,3);
 await els.next.onclick();assert(active(3));assert.equal(scheduled.length,1);await scheduled.shift()();
 assert.equal(calcPosts.length,3);assert.equal(coveragePosts.length,1);assert.equal(merchantMounts,0);
 assert.match(els.reportBody.innerHTML,/180,000원/);assert.match(els.reportBody.innerHTML,/170,000원/);assert.match(els.reportBody.innerHTML,/10,000원/);
 assert.match(els.reportBody.innerHTML,/무료 미리보기 전용이며 유료 풀이 항목 수에 포함하지 않습니다/);
 assert(!els.reportBody.innerHTML.includes('reportCheckoutSection'));
 console.log('PASS real annual plan wizard partial/stale-edit-revert/reuse/revalidation/preview only, 3 free requests/1 coverage, no checkout/provider');
})().catch(e=>{console.error(e);process.exitCode=1});
