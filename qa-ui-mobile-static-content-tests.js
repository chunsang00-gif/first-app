'use strict';
// Offline companion for actual Chromium harness: same nine real normal/mock
// report artifacts, same index reader script order, same independent literal
// excerpts. This verifies markup, not viewport, paint or browser interaction.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),EXPECT=require('./qa-ui-mobile-content-expectations');
if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^(?:OPENAI_|REPORT_|TOSS_|PREMIUM_|RENDER(?:_|$))/.test(k)))throw Error('QA_UI_STATIC_OFFLINE_REQUIRED');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
A.equal(scripts[0],'report-validator.js');A.equal(scripts.at(-2),'report-readable-export.js');A.equal(scripts.at(-1),'report-renderer.js');
for(const f of ['report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js'])A.equal(scripts.filter(x=>x===f).length,1);
const win={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
const sandbox={window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
for(const f of scripts)vm.runInNewContext(read(f),sandbox,{filename:f});
const section=(html,id)=>{const start=html.indexOf('id="detail-'+id+'"');A(start>=0,id);const tail=html.slice(start),next=tail.indexOf('class="section detail-section',1);return next<0?tail:tail.slice(0,next);};
const count=(s,needle)=>s.split(needle).length-1;
(async()=>{
 let actual=0,excerpts=0,recaps=0,nativeHeaders=0,noticeCount=0,annualImpacts=0,visibleFamilyActual=0,visibleAnnualActual=0;
 for(const [name,opts] of [['money',[]],['pressure',[]],['money64',[]],['money90',[]],['money00',[]],['stress86',[]],['work62',[]],['money94entp',[]],['money',['all-dimensions']]]){
  const x=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(...opts),r=x.result.report,id=name+(opts.length?'sf':'');
  A.equal(x.result.status,'ready');A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);A.equal(x.saleApproved,false);
  const snapshot=JSON.stringify(r),target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
  const g=win.REPORT_RENDERER.render(r,target);A(g.pass);A.equal(g.scopeVerification,'verified-delivery-contract');A.equal(g.customerSaleApproved,false);
  const markup=target.innerHTML,offline=win.REPORT_READER_EXPORT.build(r),reader=win.REPORT_READER_EXPORT;
  A.equal(JSON.stringify(r),snapshot);A.equal(count(markup,'class="copy-block'),r.meta.deliveryContract.actualTopicCount);
  for(const [chapter,phrase] of EXPECT.excerpts[id]){
   const ps=Array.from(section(markup,chapter).matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g),m=>m[1]);
   A.equal(ps.filter(p=>p.includes(esc(phrase))).length,1,id+' '+chapter+' exact reviewed excerpt');
   A.equal(count(offline,esc(phrase)),1,id+' offline excerpt');excerpts++;
  }
  const mbti=r.sections.find(s=>s.id==='mbti_contradiction'),header=EXPECT.mbtiHeaders[id],verified=require('./report-native-mbti-header-view').verified(mbti,r);
  A.equal(verified,!!header);A.equal(mbti.title,header??'입력한 성격 유형과 출생 풀이');if(verified)nativeHeaders++;
  const m=section(markup,'mbti_contradiction'),notices=id==='pressure'?0:1;
  A.equal(count(m,EXPECT.notice),notices);A.equal(count(offline,EXPECT.notice),notices);noticeCount+=notices;
  const context=require('./report-native-mbti-money-context-view').project(mbti,r),work=require('./report-native-mbti-work-context-view').project(mbti,r),stress=require('./report-native-mbti-grouped-stress-view').project(mbti,r);
  A.equal(!!context,['money','money94entp','moneysf'].includes(id));A.equal(!!work,id==='work62');A.equal(!!stress,id==='stress86');
  const family=EXPECT.visibleMbtiFamily[id]||null,view=reader.nativeMbtiRoleFamilyProjection(mbti,r,g);
  A.equal(!!view,!!family,id+' exact current visible MBTI role-family boundary');
  if(family){
   A.equal(view.index,0);A.equal(view.subtitle,family.subtitle);A.equal(view.keyJudgment,family.keyJudgment);
   A.equal(view.label,family.label);A.equal(view.text,family.paragraphs.join('\n\n'));
   const paragraph=reader.readerParagraphHtml(family.paragraphs.join('\n\n'),family.label,true),subtitle='<h3 class="report-chapter-subtitle">'+esc(family.subtitle)+'</h3>';
   for(const rendered of [m,offline]){A(rendered.includes(subtitle));A(rendered.includes('<p>'+esc(family.keyJudgment)+'</p>'));A(rendered.includes(paragraph));}
   visibleFamilyActual++;
  }
  if(context||work||stress){const v=context||work||stress;A(m.includes(reader.readerParagraphHtml(v.projection.text,v.projection.label,true)));A(offline.includes(reader.readerParagraphHtml(v.projection.text,v.projection.label,true)));}
  const annualFamily=EXPECT.visibleAnnualRepeatFamily[id]||{};
  for(const annual of r.sections.filter(s=>['year_2027_career','year_2027_relationship'].includes(s.id))){
   const expected=annualFamily[annual.id]||null,view=reader.annualRepeatFamilyProjection(annual,r,g);
   A.equal(!!view,!!expected,id+' annual repeat scope '+annual.id);
   if(!expected)continue;
   A.equal(annual.title,expected.rawTitle);A.equal(annual.keyJudgment,expected.rawJudgment);A.equal(annual.bodyLabels[0],expected.rawLabel);A.equal(annual.body[0],expected.rawBody);
   A.equal(view.index,0);A.equal(view.subtitle,expected.subtitle);A.equal(view.keyJudgment,expected.keyJudgment);A.equal(view.label,expected.label);A.equal(view.text,expected.paragraphs.join('\n\n'));
   const line=reader.readerParagraphHtml(expected.paragraphs.join('\n\n'),expected.label,true),subtitle='<h3 class="report-chapter-subtitle">'+esc(expected.subtitle)+'</h3>';
   for(const rendered of [section(markup,annual.id),offline]){A(rendered.includes(subtitle));A(rendered.includes('<p>'+esc(expected.keyJudgment)+'</p>'));A(rendered.includes(line));}
   visibleAnnualActual++;
  }
  if(['money','pressure','moneysf'].includes(id)){
   const a=r.sections.find(s=>s.id==='year_2027'),p=reader.annualDayReaderProjection(a,r);
   A(p);A.equal(p.label,id==='moneysf'?'계산 참고: 태어난 날과 2027년':'태어난 날과 2027년의 글자 조합');
   A(section(markup,'year_2027').includes(reader.readerParagraphHtml(p.text,p.label,true)));annualImpacts++;
  }
  const b=require('./report-native-balanced-recap-view').project(r),eligible=['money94entp','work62','stress86'].includes(id);A.equal(!!b,eligible,id+' exact balanced scope');
  if(b){A.deepEqual(b.originalStrengths,r.finalJudgment.strengths);A.deepEqual(b.originalWatchouts,r.finalJudgment.watchouts);A.equal(count(markup,'class="report-balanced-recap"'),1);A.equal(count(offline,'class="report-balanced-recap"'),1);
   A(markup.includes('href="#topic-'+b.chapterId+'-'+b.topicIndex+'"'));A(markup.includes('id="topic-'+b.chapterId+'-'+b.topicIndex+'"'));
   for(const v of [...b.originalStrengths,...b.originalWatchouts]){A(markup.includes('<li>'+esc(v)+'</li>'));A(offline.includes('<li>'+esc(v)+'</li>'));}recaps++;
  }else{A(!markup.includes('class="report-balanced-recap"'));A(markup.includes('class="final-strengths"')&&markup.includes('class="final-watchouts"'));}
  actual++;
 }
 // Separate exact ESFP role-family fixture; the nine original report/raw
 // header counts above are intentionally unchanged.
 const esfp=require('./qa-mbti-role-family-esfp.json'),snapshot=JSON.stringify(esfp),target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const gate=win.REPORT_RENDERER.render(esfp,target),reader=win.REPORT_READER_EXPORT,mbti=esfp.sections.find(s=>s.id==='mbti_contradiction'),family=EXPECT.visibleMbtiFamily.esfp,view=reader.nativeMbtiRoleFamilyProjection(mbti,esfp,gate);
 A(gate.pass&&view);A.equal(view.index,0);A.equal(view.subtitle,family.subtitle);A.equal(view.keyJudgment,family.keyJudgment);A.equal(view.label,family.label);A.equal(view.text,family.paragraphs.join('\n\n'));
 const paragraph=reader.readerParagraphHtml(family.paragraphs.join('\n\n'),family.label,true),subtitle='<h3 class="report-chapter-subtitle">'+esc(family.subtitle)+'</h3>';
 for(const rendered of [section(target.innerHTML,'mbti_contradiction'),reader.build(esfp)]){A(rendered.includes(subtitle));A(rendered.includes('<p>'+esc(family.keyJudgment)+'</p>'));A(rendered.includes(paragraph));}
 A.equal(JSON.stringify(esfp),snapshot);visibleFamilyActual++;
 A.deepEqual({actual,excerpts,recaps,nativeHeaders,noticeCount,annualImpacts,visibleFamilyActual,visibleAnnualActual},{actual:9,excerpts:14,recaps:3,nativeHeaders:7,noticeCount:8,annualImpacts:3,visibleFamilyActual:4,visibleAnnualActual:2});
 console.log(JSON.stringify({status:'pass',actual,excerpts,recaps,nativeHeaders,noticeCount,annualImpacts,visibleFamilyActual,visibleAnnualActual,rawImmutable:true,browserVerified:false,providerCalls:0,merchantCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
