'use strict';
// Execute the real HTML wizard plus real free-results script inside a fake
// local browser; never contact an API, merchant or paid model.
const assert=require('node:assert/strict'),fs=require('node:fs'),
path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const live=fs.readFileSync(path.join(__dirname,'live-report-ui.js'),'utf8');
const marker='<script>(()=>{let step=1,verifiedStepOne=null,resultRenderSeq=0;',start=html.lastIndexOf(marker);
assert(start>0);const end=html.indexOf('</script>',start);assert(end>start);
const wizard=html.slice(start+'<script>'.length,end);
function el(id,value=''){
 const classes=new Set(),listeners={},attrs={};
 return {id,value,checked:false,disabled:false,innerHTML:'',textContent:'',
  style:{},dataset:{},listeners,
  classList:{contains:k=>classes.has(k),add:k=>classes.add(k),
   remove:k=>classes.delete(k),toggle(k,on){if(on===undefined?!classes.has(k):on)
    classes.add(k);else classes.delete(k);return classes.has(k)}},
  addEventListener(k,f){listeners[k]=f},
  setAttribute(k,v){attrs[k]=String(v)},
  removeAttribute(k){delete attrs[k]},
  getAttribute(k){return attrs[k]??null},
  focus(){this.focused=true},
  scrollIntoView(){this.scrolled=true},
  querySelector(){return null},querySelectorAll(){return []}};
}
const ids=['inputError','birthYear','birthMonth','birthDay','time','city','birthCountry','name',
 'mbti','unknownTime','leapMonth','readerDecision','bar','prev','next',
 'actions','reportTitle','reportMeta','reportBody','summary',
 'returnFromCoverageError','coverageBackToInput','returnToInput','retryExistingReport'];
const els=Object.fromEntries(ids.map(id=>[id,el(id)]));
Object.assign(els.birthYear,{value:'1982'});
Object.assign(els.birthMonth,{value:'11'});
Object.assign(els.birthDay,{value:'24'});
Object.assign(els.time,{value:'14:20'});
Object.assign(els.city,{value:'서울'});
Object.assign(els.birthCountry,{value:'KR'});
Object.assign(els.name,{value:'검증용'});
Object.assign(els.mbti,{value:'ISFP'});
const screens=[1,2,3].map(i=>{const x=el('screen'+i);x.dataset.step=String(i);return x});
const find=selector=>selector.startsWith('#')?els[selector.slice(1)]||null:
 selector==='[data-choice="gender"] .chip.on'?{dataset:{v:'male'}}:
 selector==='[data-choice="calendar"] .chip.on'?{dataset:{v:'solar'}}:null;
const calls=[],scheduled=[],alerts=[],network={dropNext:false},coverage={count:0};
const ctx={
 window:null,console,Date,JSON,Promise,Array,Set,Map,Object,Math,Number,
 document:{getElementById:id=>els[id]||null,querySelector:find,
  querySelectorAll:selector=>selector==='.screen'?screens:[],
  addEventListener(){}},
 sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},
 BIRTH_DAY_OPTIONS:{maxDays:(calendar,y,m)=>calendar==='lunar'?30:new Date(y,m,0).getDate()},
 FREE_CALCULATION_STATE:require('./free-calculation-state'),
 setTimeout(fn){scheduled.push(fn);return scheduled.length},
 setInterval(){return 1},clearInterval(){},clearTimeout(){},
 scrollTo(){},alert(s){alerts.push(s)},
 fetch:async(url,opts)=>{
  assert.equal(url,'/api/calculate','paid and unrelated requests forbidden');
  assert.equal(opts.method,'POST');
  const input=JSON.parse(opts.body);
  assert.equal(input.birthDate,'1982-11-24');
  calls.push(input);
  if(network.dropNext){network.dropNext=false;throw Error('offline network outage')}
  return {ok:true,json:async()=>({status:'ready',calculationInput:input})};
 },
 CHARACTER_ASSETS:{state:()=>'<span>상태</span>'},
 REPORT_API:{elapsedSeconds:x=>x,timingText:()=> '테스트',progress:null,
  async coverage(){coverage.count++;return {status:'blocked',errors:['일시적 제공 범위 실패']}},
  async resume(){return {status:'missing'}}}
};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(live,ctx,{filename:'live-report-ui.js'});
vm.runInContext(wizard,ctx,{filename:'index-html-wizard.js'});
const active=n=>screens[n-1].classList.contains('active');
(async()=>{
 assert(active(1),'first page must be open');
 assert(els.birthYear.innerHTML.includes('1900년'),
  'picker must support the server-wide birth year 1900 lower bound');
 for(const [id,msg] of [
  ['birthYear','출생연도를'],['birthMonth','출생월을'],
  ['birthDay','출생일을'],['city','출생도시를'],['birthCountry','출생 국가를'],
  ['time','출생시간을'],['name','이름을']
 ]){
  const old=els[id].value;
  els[id].value='';
  if(id==='time')els.unknownTime.checked=false;
  await els.next.onclick();
  assert(active(1),'missing '+id+' must not advance the wizard');
  assert(els.inputError.textContent.includes(msg),
   'tell a mobile visitor the specific missing field '+id);
  assert(els[id].focused,'focus missing input '+id);
  assert(els[id].scrolled,'scroll the omitted input into view '+id);
  assert.equal(els[id].getAttribute('aria-invalid'),'true');
  assert.equal(calls.length,0,'do not hit the free API with missing inputs');
  els[id].value=old;
 }
 // A mobile network failure should keep every entered field and button.
 network.dropNext=true;
 await els.next.onclick();
 assert(active(1),'failed free calculation must remain on the input form');
 assert.equal(els.birthYear.value,'1982');
 assert.equal(els.birthDay.value,'24');
 assert.equal(els.name.value,'검증용');
 assert(alerts.some(x=>x.includes('계산 서버에서 생년월일')),
  'a network error should show a meaningful local retry message');
 assert(!els.next.disabled,'Next is enabled again even after a failed fetch');
 await els.next.onclick();
 assert(active(2),'a retry with unchanged fields can still validate');
 assert.equal(calls.length,2,'one failed attempt and one successful free calculation');
 await els.next.onclick();assert(active(3));
 assert.equal(scheduled.length,1,'one free result render is scheduled');
 await scheduled.shift()();
 assert.equal(calls.length,2,'free results MUST NOT call /api/calculate again');
 assert.equal(coverage.count,1);
 assert(els.reportBody.innerHTML.includes('제공 가능 범위를 확인하지 못했습니다'));
 assert.equal(typeof els.returnFromCoverageError.listeners.click,'function');
 els.returnFromCoverageError.listeners.click();
 assert(active(1),'return after coverage failure must reset actual wizard');
 assert.equal(els.next.textContent,'사주 확인하기');
 assert.equal(els.birthDay.value,'24','birth values survive coverage failures');
 await els.next.onclick();
 assert(active(2),'Next must work after returning from free coverage error');
 assert.equal(calls.length,2,'same successfully verified input reuses cached free calculation');
 await els.next.onclick();assert(active(3));
 await scheduled.shift()();
 assert.equal(coverage.count,2,'a coverage failure retries only /api/report-coverage');
 assert.equal(calls.length,2,'coverage retry must NOT duplicate /api/calculate');
 // A temporary owner-only status HTTP error is not a failed charge or
 // report generation. Exercise real report-api-contract polling inside the
 // actual result UI, then retry only the existing job from the visible button.
 const priorResume=ctx.REPORT_API.resume,priorStorage=ctx.sessionStorage;
 const storedJob=new Map([['reportJobId','existing-id'],['reportJobAccessToken','a'.repeat(64)]]);
 const statusCalls=[],statusCodes=[503,429,200,503,404,403,200];
 const storage={getItem:k=>storedJob.get(k)||null,setItem:(k,v)=>storedJob.set(k,v),removeItem:k=>storedJob.delete(k)};
 const apiCtx={window:null,sessionStorage:storage,console,Date,JSON,Promise,
  REPORT_VALIDATOR:{validate:()=>({pass:true,structuralPass:true,scopeVerification:'verified-delivery-contract'})},
  setTimeout:fn=>{fn();return 1},fetch:async(url,opts)=>{
   assert.equal(url,'/api/report-status?id=existing-id');
   assert.equal(opts.headers['x-report-access-token'],'a'.repeat(64));
   assert.equal(opts.method,undefined,'read existing status only');
   statusCalls.push(url);
   const status=statusCodes.shift();
   return {status,ok:status===200,json:async()=>status===200?{status:'ready',deliveryContractRequired:true,report:{sections:[{title:'보관된 보고서',body:['기존 원고 본문']} ]}}:{error:'STATUS_UNAVAILABLE'}};
  }};
 apiCtx.window=apiCtx;vm.createContext(apiCtx);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'report-api-contract.js'),'utf8'),apiCtx);
 ctx.sessionStorage=storage;ctx.REPORT_API.resume=apiCtx.REPORT_API.resume;
 assert.equal(await ctx.LIVE_REPORT_UI.resume(),true);
 assert.equal(statusCalls.length,1);
 assert.equal(storedJob.get('reportJobId'),'existing-id');
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/,'temporary HTTP failure must offer visible owner-only recovery');
 assert.equal(typeof els.retryExistingReport.listeners.click,'function');
 await els.retryExistingReport.listeners.click();
 assert.equal(statusCalls.length,2,'retry the same owner-bound GET, never create a report');
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/,'429 is also retryable by explicit owner action');
 await els.retryExistingReport.listeners.click();
 assert.equal(statusCalls.length,3);
 assert.equal(storedJob.has('reportJobId'),false,'ready artifact clears pending job only');
 assert.match(els.reportBody.innerHTML,/기존 원고 본문/,'same owner artifact opens after status retry');
 assert.equal(JSON.parse(storedJob.get('reportCompleted')).status,'ready');
 // An expired artifact is a different result and must show return control.
 storedJob.delete('reportCompleted');
 storedJob.set('reportJobId','existing-id');
 assert.equal(await ctx.LIVE_REPORT_UI.resume(),true);
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/);
 await els.retryExistingReport.listeners.click();
 assert.equal(statusCalls.length,5);
 assert.equal(storedJob.has('reportJobId'),false,'definitive 404 clears expired job');
 assert.match(els.reportBody.innerHTML,/이전 분석 작업이 만료됐습니다/);
 // A denied token is not a transient retry candidate.
 storedJob.set('reportJobId','existing-id');
 storedJob.set('reportJobAccessToken','a'.repeat(64));
 assert.equal(await ctx.LIVE_REPORT_UI.resume(),true);
 assert.equal(statusCalls.length,6);
 assert.doesNotMatch(els.reportBody.innerHTML,/기존 보고서 다시 조회/);
 assert.equal(storedJob.get('reportJobId'),'existing-id');
 // A newly started paid job whose first status check hit a transient
 // response uses the same retry control; no second generation.
 storedJob.delete('reportJobId');
 let mockStarts=0;
 const priorGenerate=ctx.REPORT_API.generate;
 ctx.REPORT_API.generate=async()=>{mockStarts++;storedJob.set('reportJobId','existing-id');return {status:'error',canRetryExisting:true}};
 await ctx.LIVE_REPORT_UI.generatePurchased({status:'ready'},{orderId:'existing-order',ownerToken:'a'.repeat(64)});
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/);
 await els.retryExistingReport.listeners.click();
 assert.equal(mockStarts,1);
 assert.equal(statusCalls.length,7);
 assert.match(els.reportBody.innerHTML,/기존 원고 본문/);
 // Actual paid-entry API path: POST acknowledges the existing purchase, then
 // the first owner status GET loses its network connection before any response.
 ctx.REPORT_API.generate=apiCtx.REPORT_API.generate;
 const paidFixture={orderId:'existing-order',ownerToken:'a'.repeat(64)};
 const readyFixture={status:'ready',deliveryContractRequired:true,report:{sections:[{title:'보관된 보고서',body:['연결 복구 원고']}]}};
 const networkCalls=[];
 let nextStart='processing',nextStatus='throw';
 apiCtx.fetch=async(url,opts)=>{
  networkCalls.push([opts.method||'GET',url]);
  if(url==='/api/report'){
   assert.equal(opts.method,'POST');
   assert.deepEqual(JSON.parse(opts.body).purchase,paidFixture);
   if(nextStart==='throw')throw new TypeError('Failed to fetch before job established');
   const accessToken=nextStart==='malformed'?'not-an-owner-token':paidFixture.ownerToken;
   return {ok:true,status:200,json:async()=>({status:'processing',jobId:'network-job',accessToken})};
  }
  assert.equal(url,'/api/report-status?id=network-job');
  assert.equal(opts.method,undefined);
  assert.equal(opts.headers['x-report-access-token'],paidFixture.ownerToken);
  if(nextStatus==='owner-changed'){
   storedJob.set('reportJobAccessToken','b'.repeat(64));
   throw new TypeError('Failed to fetch old owner status');
  }
  if(nextStatus==='throw')throw new TypeError('Failed to fetch owner status');
  if(nextStatus===403||nextStatus===422){
   const response={ok:false,status:nextStatus,json:async()=>({error:'owner status denied'})};
   response.clone=()=>response;
   return response;
  }
  if(nextStatus==='body-throw')return {ok:true,status:200,json:async()=>{throw new TypeError('connection lost reading status body')}};
  if(nextStatus==='body-abort')return {ok:true,status:200,json:async()=>{const error=new Error('aborted status body');error.name='AbortError';throw error}};
  if(nextStatus==='body-syntax')return {ok:true,status:200,json:async()=>{throw new SyntaxError('invalid JSON')}};
  return {ok:true,status:200,json:async()=>readyFixture};
 };
 storedJob.clear();
 await ctx.LIVE_REPORT_UI.generatePurchased({status:'ready'},paidFixture);
 assert.deepEqual(networkCalls,[['POST','/api/report'],['GET','/api/report-status?id=network-job']]);
 assert.equal(storedJob.get('reportJobId'),'network-job');
 assert.equal(storedJob.get('reportJobAccessToken'),paidFixture.ownerToken);
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/,'network rejection after job acknowledgment must offer owner-only retry');
 assert.doesNotMatch(els.reportBody.innerHTML,/입력 정보 그대로 다시 생성/);
 assert.equal(typeof els.retryExistingReport.listeners.click,'function');
 nextStatus=200;
 await els.retryExistingReport.listeners.click();
 assert.deepEqual(networkCalls,[['POST','/api/report'],['GET','/api/report-status?id=network-job'],['GET','/api/report-status?id=network-job']]);
 assert.match(els.reportBody.innerHTML,/연결 복구 원고/);
 assert.equal(storedJob.has('reportJobId'),false);
 assert.equal(JSON.parse(storedJob.get('reportCompleted')).status,'ready');
 // A 200 header alone is not delivery if the status body connection drops.
 for(const statusMode of ['body-throw','body-abort']){
  storedJob.clear();networkCalls.length=0;nextStatus=statusMode;
  await ctx.LIVE_REPORT_UI.generatePurchased({status:'ready'},paidFixture);
  assert.deepEqual(networkCalls,[['POST','/api/report'],['GET','/api/report-status?id=network-job']]);
  assert.equal(storedJob.get('reportJobId'),'network-job');
  assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/,'transport interruption while reading an acknowledged owner status body must offer GET-only retry');
  nextStatus=200;
  await els.retryExistingReport.listeners.click();
  assert.deepEqual(networkCalls,[['POST','/api/report'],['GET','/api/report-status?id=network-job'],['GET','/api/report-status?id=network-job']]);
  assert.match(els.reportBody.innerHTML,/연결 복구 원고/);
 }
 // A reopened existing job with the same transient fetch rejection must
 // remain recoverable without even a mock start request.
 storedJob.clear();networkCalls.length=0;nextStatus='throw';
 storedJob.set('reportJobId','network-job');
 storedJob.set('reportJobAccessToken',paidFixture.ownerToken);
 assert.equal(await ctx.LIVE_REPORT_UI.resume(),true);
 assert.match(els.reportBody.innerHTML,/기존 보고서 다시 조회/);
 nextStatus=200;
 await els.retryExistingReport.listeners.click();
 assert.deepEqual(networkCalls,[['GET','/api/report-status?id=network-job'],['GET','/api/report-status?id=network-job']]);
 assert.match(els.reportBody.innerHTML,/연결 복구 원고/);
 // The recovery signal must not be broadened beyond an established owner GET.
 for(const [startMode,statusMode,expected] of [['throw',200,1],['malformed',200,1],['processing',403,2],['processing',422,2],['processing','owner-changed',2],['processing','body-syntax',2]]){
  storedJob.clear();networkCalls.length=0;nextStart=startMode;nextStatus=statusMode;
  delete els.retryExistingReport.listeners.click;
  await ctx.LIVE_REPORT_UI.generatePurchased({status:'ready'},paidFixture);
  assert.equal(networkCalls.length,expected);
  assert.doesNotMatch(els.reportBody.innerHTML,/기존 보고서 다시 조회|입력 정보 그대로 다시 생성/);
  assert.equal(els.retryExistingReport.listeners.click,undefined);
  assert.equal(networkCalls.filter(([method])=>method==='POST').length,1);
 }
 ctx.REPORT_API.generate=priorGenerate;
 ctx.REPORT_API.resume=priorResume;ctx.sessionStorage=priorStorage;
 ctx.sessionStorage.getItem=key=>key==='reportJobId'?'expired-id':null;
 assert.equal(await ctx.LIVE_REPORT_UI.resume(),true);
 assert(els.reportBody.innerHTML.includes('이전 분석 작업이 만료됐습니다'));
 assert.equal(typeof els.returnToInput.listeners.click,'function');
 els.returnToInput.listeners.click();
 assert(active(1),'expired job return must reset wizard state');
 assert(!els.actions.classList.contains('hidden'));
 await els.next.onclick();assert(active(2));
 assert.equal(calls.length,2,'expired report return must preserve ready free receipt');
 els.prev.onclick();assert(active(1));
 els.name.value='다른 독자';
 await els.next.onclick();
 assert(active(2),'changing actual personal data requires a fresh free calculation');
 assert.equal(calls.length,3,'a changed name invalidates previously verified calculation');
 assert.equal(calls[2].name,'다른 독자');
 // Newly verified data still reaches the result flow once.
 await els.next.onclick();assert(active(3));
 await scheduled.shift()();
 assert.equal(coverage.count,3);
 assert.equal(calls.length,3);
 // A late old FREE scope response must not replace a new form or result.
 let resolveOld;
 ctx.REPORT_API.coverage=()=>new Promise(resolve=>{resolveOld=resolve});
 const validInput=calls.at(-1),receipt={status:'ready',calculationInput:validInput};
 const staleRequest=ctx.LIVE_REPORT_UI.run(receipt,validInput);
 assert.equal(typeof resolveOld,'function','the old scope request is pending');
 ctx.REPORT_STEP_NAVIGATION.returnToInput();
 assert(active(1),'leaving the result must invalidate its pending request');
 const staleErrorText='이전 요청이 현재 화면을 덮어쓰면 안 됩니다';
 resolveOld({status:'blocked',errors:[staleErrorText]});
 await staleRequest;
 assert(active(1),'late scope failure cannot reopen the old result');
 assert(!els.reportBody.innerHTML.includes(staleErrorText),
  'old scope response must not show a new error after leaving');
 // Deferred callbacks queued for an abandoned result must also be dropped.
 await els.next.onclick();assert(active(2));
 await els.next.onclick();assert(active(3));
 assert.equal(scheduled.length,1);
 ctx.REPORT_STEP_NAVIGATION.returnToInput();
 const beforeQueued=coverage.count;
 await scheduled.shift()();
 assert(active(1));
 assert.equal(coverage.count,beforeQueued,'abandoned result callback must be a no-op');
 assert.equal(calls.length,3,'no extra calculation during these races');
 // Same synthetic birth time and money concern as the offline first paid
 // wire capture. Run the actual calculation and scope handlers in-process.
 const {handler}=require('./server'),{EventEmitter}=require('node:events'),requestPaths=[];
 let freePacket;
 async function dispatch(url,opts){
  assert(['/api/calculate','/api/report-coverage'].includes(url),'never request payment or provider');
  requestPaths.push(url);
  const req=Object.assign(new EventEmitter(),{url,method:'POST',headers:{},socket:{remoteAddress:'127.0.0.1'}});
  let status,packet;
  const pending=handler(req,{writeHead(code){status=code;},end(data){packet=JSON.parse(data);}});
  req.emit('data',opts.body);req.emit('end');await pending;
  assert.equal(status,200);
  if(url==='/api/calculate')freePacket=packet;
  return {ok:true,json:async()=>packet};
 }
 Object.assign(els.birthYear,{value:'1994'});Object.assign(els.birthMonth,{value:'10'});
 Object.assign(els.birthDay,{value:'15'});Object.assign(els.time,{value:'02:20'});
 els.birthCountry.value='KR';
 els.readerDecision.value='적금을 유지할지 대출을 상환할지 고민입니다.';
 ctx.fetch=dispatch;
 let view;
 ctx.REPORT_API.coverage=async input=>{
  const response=await dispatch('/api/report-coverage',{body:JSON.stringify(input)});
  view=await response.json();return view;
 };
 await els.next.onclick();assert(active(2));
 const confirmation=els.summary.innerHTML;
 assert.match(confirmation,/1994-10-15/);assert.match(confirmation,/02:20/);
 assert(!confirmation.includes('겉글자가 안쪽 글자를 제약'));
 await els.next.onclick();assert(active(3));
 await scheduled.shift()();
 assert.match(els.reportMeta.textContent,/1994-10-15 · 02:20 · 서울 · ISFP/);
 assert.deepEqual(requestPaths,['/api/calculate','/api/report-coverage']);
 const {birthplace,birthCountry,...withoutCity}=freePacket.calculationInput;
 assert.equal(birthCountry,'KR','actual wizard must carry explicit country to both server stages');
 assert.match(confirmation,/대한민국/);
 assert.equal(birthplace,'서울','the actual wizard requires a city');
 assert.deepEqual(freePacket.chart,require('./report-facts-node').build(withoutCity).chart,
  'city required by wizard must not change the paired offline fixture chart');
 const markup=els.reportBody.innerHTML;
 assert.equal(view.firstChapterFeasibility.status,'source-candidate-not-validated');
 assert.equal(view.estimate.evidenceEligibleTopicUpperBound,16);
 assert.match(markup,/6개 장 · 작성 후보 최대 16개 항목/);
 assert.match(markup,/현재 유료 판매 불가/);
 assert.match(markup,/지금은 구성안만 확인할 수 있습니다/);
 assert.match(markup,/현재 화면에서는 풀이 본문을 제공하지 않습니다/);
 assert(!/이미 무료 공개|무료 풀이 및 직접 입력한 선호|무료 풀이와 겹치는 근거 또는 입력하신 선호/.test(markup));
 assert(!Object.hasOwn(view,'readingSample')&&!Object.hasOwn(view,'interpretivePreviews'));
 assert(!markup.includes('태어난 시간의 겉글자가 안쪽 글자를 제약합니다.'));
 assert(!markup.includes('풀이 본문은 결제를 확인한 뒤 제공합니다.'),
  'scope-only HOLD must not instruct or imply that checkout delivers a report now');
 // Same real free wizard, but a known unanswerable mixed pressure
 // question: keep the calculation screen and never mount checkout.
 ctx.REPORT_STEP_NAVIGATION.returnToInput();
 Object.assign(els.birthYear,{value:'1982'});Object.assign(els.birthMonth,{value:'1'});
 Object.assign(els.birthDay,{value:'15'});Object.assign(els.time,{value:'14:20'});
 els.readerDecision.value='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
 let impossibleMounts=0;ctx.REPORT_CHECKOUT_UI={mount:async()=>{impossibleMounts++}};
 await els.next.onclick();assert(active(2));
 await els.next.onclick();assert(active(3));
 await scheduled.shift()();
 assert.equal(freePacket.status,'ready');
 assert.equal(view.estimate.canAttemptGeneration,false);
 assert.equal(view.firstChapterFeasibility.buyerQuestionRouteAvailable,false);
 assert.match(els.reportBody.innerHTML,/입력한 고민의 답변 미검증/);
 assert.match(els.reportBody.innerHTML,/현재 화면에서는 계산에 따른 구성안만 확인할 수 있습니다/);
 assert.equal(impossibleMounts,0,'do not mount checkout even if sales config were enabled');
 console.log('PASS actual input-confirm-result browser flow: free calculation once per stable input, no second free API on results, retry coverage separately, offline retry retains inputs and new name forces verification; 0 paid calls');
})().catch(e=>{console.error(e);process.exitCode=1});
