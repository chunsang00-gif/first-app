'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const ui=fs.readFileSync(require('node:path').join(__dirname,'live-report-ui.js'),'utf8');
const validate=require('./input-validation').validateInput;
const facts=require('./report-facts-node');
const birthDays=require('./birth-day-options');
const lunarCalendar=require('lunar-javascript');
for(const key of ["calendar:choice('calendar')","leapMonth:$('#leapMonth').checked","birthDate","unknownBirthTime"]){
 assert(html.includes(key),'visible input flow must preserve '+key);
}
assert(html.includes("fetch('/api/calculate'"),'step one must be checked with free server calculation');
assert(html.includes("checked?.status!=='ready'"),'invalid or ambiguous calendar results must block navigation');
assert(html.includes("if(!response.ok||checked?.status!=='ready')"),'HTTP failures must not enter report flow');
assert(html.includes('FREE_CALCULATION_STATE.key(data())!==FREE_CALCULATION_STATE.key(d)'),
 'all changed personal inputs during calculation must force revalidation');
assert(html.includes('FREE_CALCULATION_STATE.matchesReady(checked,d)'),
 'step one must verify the actual ready packet returned by the server');
assert(html.includes('LIVE_REPORT_UI.run(receipt?.result,receipt?.submission)'),
 'results must reuse free verified calculation instead of repeating it');
assert(ui.includes('FREE_CALCULATION_STATE.key(input())!==FREE_CALCULATION_STATE.key(verifiedInput)'),
 'result view must reject stale or changed free calculation');
assert(html.includes('step=2;show();return;'),'navigate only after the free calculation succeeded');
for(const [id,label] of [['birthYear','생년월일'],['time','출생시간'],['city','출생도시'],['name','이름'],['mbti','MBTI']]){
 assert(html.includes('for="'+id+'">'+label+'</label>'),
  'tapping the visible label should focus '+id);
}
assert(html.includes('id="inputError"')&&html.includes('role="alert"'),
 'missing fields must be announced in a screen-reader-accessible message');
assert(html.includes("target.focus?.({preventScroll:true})"),
 'focus should move to the first missing mobile form field');
assert(ui.includes("calendar:calendar==='lunar'||calendar==='음력'?'lunar':'solar'"));
assert(ui.includes('catalog.chapterDefinitions')&&ui.includes('catalog.topicDefinitions'),'visible scope count must use verified server catalog, not stale promises');
assert(!ui.includes('12개 장을 작성한 뒤'),'free scope loading must not pretend a paid report is being generated');
assert(ui.includes('showScopeError(e)')&&ui.includes('returnFromCoverageError'),'scope query failures must offer recovery');
assert(ui.includes("leapMonth:Boolean($('#leapMonth')?.checked)"),
 'premium request input must preserve the checked leap-month field');
assert(html.includes('id="birthCountry"')&&html.includes('for="birthCountry"'));
assert(html.includes("birthCountry:val('birthCountry')"));
assert(ui.includes("birthCountry:value('birthCountry')"));
// A real lunar 2/30 must be selectable even when civil February has only
// 28 or 29 days. The exact 29/30-day length is checked on the free server.
assert.equal(birthDays.maxDays('lunar',1982,2),30);
assert.equal(birthDays.maxDays('lunar',2024,2),30);
assert.equal(birthDays.maxDays('solar',2024,2),29);
assert.equal(birthDays.maxDays('solar',2025,2),28);
assert.equal(birthDays.maxDays('solar',2026,4),30);
assert.equal(birthDays.maxDays('solar',2026,1),31);
assert.equal(birthDays.maxDays('solar',0,2),31);
assert(html.includes('<script src="birth-day-options.js"></script>'));
assert(html.includes("BIRTH_DAY_OPTIONS.maxDays(choice('calendar'),yy,mm)"));
assert(html.includes('refreshBirthDays()}});'),
 'switching solar/lunar must rebuild day options without a reload');
const fullSecondMonth=Array.from({length:35},(_,i)=>1980+i)
 .find(year=>lunarCalendar.LunarMonth.fromYm(year,2).getDayCount()===30);
assert(fullSecondMonth,'oracle: at least one observed lunar February with 30 days');
const fullLunarFeb30=String(fullSecondMonth)+'-02-30';
assert.equal(require('./input-validation').validateInput({
 calendar:'lunar',birthDate:fullLunarFeb30,leapMonth:false,
 gender:'male',birthTime:'14:20',mbti:'ISFP'
}).length,0,'actual lunar February 30 must remain allowed by backend');

const base={calendar:'lunar',leapMonth:false,birthDate:'1982-11-24',
 birthTime:'14:20',birthplace:'서울',gender:'male',mbti:'ISFP',name:'검증용'};
assert.deepEqual(validate(base),[]);
const ready=facts.build(base,2027);
assert.equal(ready.status,'ready');
assert.equal(ready.calculationInput.calendar,'lunar');
assert.equal(ready.calculationInput.leapMonth,false);
assert.equal(ready.calculationInput.birthDate,'1982-11-24');
assert.equal(ready.calculationInput.birthTime,'14:20');
assert.equal(ready.facts.solarTermTiming.monthBranchFromJie,ready.chart.month[1]);
for(const bad of [
 {...base,calendar:'solar',leapMonth:true},
 {...base,calendar:'lunar',birthDate:'1982-13-24'},
 {...base,calendar:'lunar',birthDate:'1982-11-31'},
 {...base,unknownBirthTime:'false'}
])assert(validate(bad).length>0,'invalid date/calendar must be rejected by calculate endpoint');
console.log('PASS UI->free birth calendar validation->report input provenance, correct lunar date and invalid leap/date refusal; 0 paid calls');

// Execute the actual Step 1 handler with the real in-process HTTP handler.
// No browser framework, provider, payment or external I/O is needed.
async function boundaryWiring(){
 const vm=require('node:vm'),{EventEmitter}=require('node:events'),{handler}=require('./server');
 const start=html.indexOf("$('#next').onclick=async()=>{");
 const end=html.indexOf('// The result page must update',start);
 assert(start>=0&&end>start);
 async function invoke(path,options){
  assert(['/api/calculate','/api/report-coverage'].includes(path));
  const req=Object.assign(new EventEmitter(),{url:path,method:options.method,headers:{},socket:{remoteAddress:'127.0.0.1'}});
  let status,packet;
  const request=handler(req,{writeHead(code){status=code;},end(json){packet=JSON.parse(json);}});
  req.emit('data',options.body);req.emit('end');await request;
  return {status,packet};
 }
 async function calculate(path,options){
  const {status,packet}=await invoke(path,options);
  assert.equal(status,422);
  return {ok:false,json:async()=>packet};
 }
 // Explicit country is an input fact, not a guessed city alias.
 const countryInput={...base,calendar:'solar',birthDate:'2026-02-04',
  birthTime:'04:30',birthplace:'천안',birthCountry:'KR',unknownBirthTime:false};
 const explicit=await invoke('/api/calculate',{method:'POST',body:JSON.stringify(countryInput)});
 assert.equal(explicit.status,200);
 assert.equal(explicit.packet.chart.year,'乙巳');
 assert.equal(explicit.packet.calculationInput.birthCountry,'KR');
 assert.equal(explicit.packet.calculationPolicy.solarTermClock,'Asia/Seoul');
 const countryOffer=require('./report-checkout-offer').build(countryInput);
 assert.equal(countryOffer.candidateTopicUpperBound,18);
 assert.deepEqual(countryOffer,require('./report-checkout-offer').build({...countryInput,birthplace:'서울'}));
 const coverage=await invoke('/api/report-coverage',{method:'POST',body:JSON.stringify(countryInput)});
 assert.equal(coverage.status,200);
 for(const input of [{...countryInput,birthTime:'05:02'},
  {...countryInput,birthCountry:'OTHER',birthplace:'서울'},
  {...countryInput,birthDate:'1988-02-04'}, {...countryInput,birthCountry:'invalid'}]){
  assert.equal((await invoke('/api/calculate',{method:'POST',body:JSON.stringify(input)})).status,422);
  assert.equal((await invoke('/api/report-coverage',{method:'POST',body:JSON.stringify(input)})).status,422);
  assert.throws(()=>require('./report-checkout-offer').build(input));
 }
 const historical={...countryInput,birthDate:'1982-02-04',birthTime:'12:44'};
 const h=await invoke('/api/calculate',{method:'POST',body:JSON.stringify(historical)});
 assert.equal(h.status,200);
 assert.equal(h.packet.chart.year,'辛酉');
 assert.equal(h.packet.fortune.status,'unavailable_historical_kst_fortune_unverified');
 assert.deepEqual(h.packet.fortune.decades,[]);
 assert.equal(h.packet.fortune.activeDecade,null);
 assert.equal((await invoke('/api/report-coverage',{method:'POST',body:JSON.stringify(historical)})).status,200);
 assert.equal((await invoke('/api/calculate',{method:'POST',body:JSON.stringify({...historical,birthTime:'12:45'})})).status,422);
 for(const birthplace of ['서울','평택','경기도 안성','경기도평택시']){
  for(const [birthTime,year,month] of [['04:30','乙巳','己丑'],['05:15','丙午','庚寅']]){
   const input={...base,calendar:'solar',birthDate:'2026-02-04',birthTime,birthplace,unknownBirthTime:false};
   const {status,packet}=await invoke('/api/calculate',{method:'POST',body:JSON.stringify(input)});
   assert.equal(status,200);
   assert.equal(packet.chart.year,year);
   assert.equal(packet.chart.month,month);
   assert.equal(packet.calculationPolicy.solarTermClock,'Asia/Seoul');
  }
 }
 for(const birthplace of ['서울','평택','경기도 안성','경기도평택시'])
 for(const [birthTime,unknownBirthTime,field,message] of [
  ['05:02',false,'time','절기 경계와 겹치는 시간이에요. 분 단위 입력만으로는 풀이 기준을 확정할 수 없어요.'],
  ['',true,'unknownTime','이 날짜는 출생 시간에 따라 풀이 기준이 달라져요. 출생 시간을 확인해 입력해 주세요.']
 ]){
  const input={...base,calendar:'solar',birthDate:'2026-02-04',birthTime,unknownBirthTime,birthplace};
  const button={disabled:false,textContent:'다음'},seen=[];
  const context={step:1,$:()=>button,val:()=>true,data:()=>input,window:{},verifiedStepOne:null,
   clearInputError(){},inputError:(...args)=>seen.push(args),alert:msg=>seen.push(['alert',msg]),fetch:calculate};
  vm.runInNewContext(html.slice(start,end),context);
  await button.onclick();
  assert.deepEqual(seen,[[field,message]]);
  assert.equal(context.step,1);
  assert.equal(button.disabled,false);
 }
}
boundaryWiring().then(()=>console.log('PASS HTTP 422 solar-term boundary explains both birth-time states inline in Korean'))
 .catch(e=>{console.error(e);process.exitCode=1;});
