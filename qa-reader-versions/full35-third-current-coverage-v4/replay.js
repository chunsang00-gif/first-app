'use strict';
// Rebuild from the pinned, unmodified V9 runtime plus only the new diagnostic
// files. No old output is used as source; fixture contains input and expected
// hashes solely for regression comparison. Use an isolated keyless process.
const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual;
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),bytes=x=>C.createHash('sha256').update(x).digest('hex'),runtime=path.resolve(process.argv[2]),R=m=>require(path.join(runtime,m)),cases=require('./fixtures.json');
const manifest=fs.readFileSync(path.join(runtime,'full35-normal-distinct-source-pins-v9.json'));A.equal(bytes(manifest),'d5d2a0ddb2dc49ae292d3cef86efe7b703bed338a9e6dfc5b7d85ed2920ca28e');
const pins=JSON.parse(manifest);A.equal(Object.keys(pins).length,1276);for(const [f,d] of Object.entries(pins))A.equal(bytes(fs.readFileSync(path.join(runtime,f))),d,'BASE_PIN_CHANGED:'+f);
for(const f of fs.readdirSync(path.join(__dirname,'source')))A.deepEqual(fs.readFileSync(path.join(runtime,f)),fs.readFileSync(path.join(__dirname,'source',f)),'SOURCE_OVERLAY_CHANGED:'+f);
let external=0;global.fetch=()=>{external++;throw Error('NETWORK_DENIED')};
const wanted=process.argv.slice(3);
for(const name of wanted){
 let f=structuredClone(cases[name]??cases['work65-23']), config=f.runtimeVersion;if(name==='work65-time-edge'){f.groups.workSchedule.answers={availableMinutes:'90',prepareCurrentMinutes:'50',practiceNewMinutes:'85',fixedChoice:'current'};config=4;}if(name==='work65-time-omitted'){delete f.groups.workSchedule;config=4;}
 const names={1:['qa-normal-distinct-intake-v3','qa-normal-distinct-plan-graph-v5'],2:['qa-normal-distinct-intake-v3','qa-third-prospective-plan-v2'],3:['qa-normal-distinct-intake-v3','qa-third-prospective-plan-v3'],4:['qa-third-work-intake-v4','qa-third-work-prospective-v4']}[config],I=R(names[0]),P=R(names[1]),W=R('qa-normal-third-coverage-runner-v'+config),F=R('report-facts-node'),input=f.input;
 const groups=Object.fromEntries(Object.entries(f.groups).map(([k,g])=>[k,{occurrenceId:C.randomBytes(16).toString('hex'),...g}])),context={kind:'full35-reader-context-v2',intakeId:C.randomBytes(24).toString('hex'),groups},i=I.build(input,{kind:'qa-occurrence-intake-v12-all-six',groups,sharedCareer:null}),packet=F.build(input,2027),plan=P.plan(input,i.derivedContexts),graph=P.graph(input,i.derivedContexts,plan),reviewDigest=h({purpose:'third-current-coverage-replay',input,packet,context,plan,graph});
 const v=W.createRunner().run({owner:Symbol('fresh-owner'),reviewDigest,input,packet,context,plan,graph,derivedContexts:i.derivedContexts,planBinding:h(plan),graphBinding:h(graph),contextBinding:h(context),occurrenceBinding:h(i.occurrenceBindings),sourceVersion:'third-current-coverage-v'+config});
 A.equal(v.actualNormalFull35Count,0);A.equal(v.actualNormalReportCount,0);A.equal(v.reserveAllowed,false);A.equal(v.purchaseEnabled,false);A.equal(v.providerCalls,0);A.equal(v.merchantCalls,0);A.equal(external,0);
 const by=Object.fromEntries(v.developmentCheckpointRows.map(r=>[r.topicId,r]));if(name==='work65-time-edge'){A.equal(v.verifiedDevelopmentRowCount,23);const a=by['integrated_judgment.tradeoff'].meta.arithmetic;A.equal(a.total,'135');A.equal(a.difference,'-45');A(by['integrated_judgment.tradeoff'].row.text.includes('최대 40분'));for(const [id,d] of Object.entries(cases['work65-23'].expectedRows))if(!id.startsWith('integrated_judgment.'))A.equal(by[id].rawDigest,d);}
 else if(name==='work65-time-omitted'){A.equal(v.verifiedDevelopmentRowCount,21);A.deepEqual(v.unimplementedTopicIds,cases['work65-21'].expectedMissing);A(!by['integrated_judgment.insight']&&!by['integrated_judgment.tradeoff']);}
 else {A.equal(v.verifiedDevelopmentRowCount,f.expectedRowCount);A.deepEqual(v.unimplementedTopicIds,f.expectedMissing);A.deepEqual(Object.fromEntries(Object.entries(by).map(([id,r])=>[id,r.rawDigest])),f.expectedRows);}
 console.log(name,JSON.stringify({basePins:Object.keys(pins).length,actualRows:v.verifiedDevelopmentRowCount,missing:v.unimplementedTopicIds.length,actualCheckpointCount:v.keylessAuthorCalls,provider:0,merchant:0,external,contextBinding:h(context),currentRunDigest:v.currentRunDigest,arithmetic:by['integrated_judgment.tradeoff']?.meta?.arithmetic??null}));
 if(name==='work65-time-edge'||name==='work65-time-omitted')fs.writeFileSync(path.join(__dirname,'evidence',name+'-replay.json'),JSON.stringify({input,context,packet,plan,graph,result:v}));
}
