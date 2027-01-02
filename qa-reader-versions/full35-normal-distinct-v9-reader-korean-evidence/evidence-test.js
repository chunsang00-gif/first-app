'use strict';
const A=require('assert/strict'),fs=require('fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'draft.html'),'utf8');
const source=html.split('// BEGIN_KOREAN_SOURCE_DISPLAY')[1]?.split('// END_KOREAN_SOURCE_DISPLAY')[0];
A(source,'MISSING_KOREAN_SOURCE_DISPLAY');
const {sourceDisplay}=vm.runInNewContext(source+'\n;({sourceDisplay})');
const input=require(require('path').resolve(process.env.ACTUAL_REPORT||require('path').join(process.env.NORMAL_RUNTIME,'..','contract-actual-v9.json')));
const raw=input.result??input;let count=0,Refs=0,typed=0;for(const d of raw.liveOwnerDiagnostics){const x=sourceDisplay(d);A.equal(x.unmapped,0,d.topicId);A(x.labels.length);A(x.boundaries.length);A(!(/[\p{Script=Han}]|natal\.|facts\.|reader_context\.|fortune\.|person\.mbti|annual\./u.test(JSON.stringify(x))),d.topicId);count++;Refs+=d.sourceRefs.length;typed+=d.typedRefs.length}
A.equal(count,35);
const known=sourceDisplay({actualCurrentRunOwnerVerified:true,sourceRefs:['natal.year.hidden.甲','natal.year.hidden.壬','person.mbti'],typedRefs:['reader_context.full35.datedHistory.first.date']});
const duplicate=sourceDisplay({actualCurrentRunOwnerVerified:true,sourceRefs:['natal.year.hidden.甲','natal.year.hidden.甲'],typedRefs:[]});A.equal(duplicate.labels.length,1);A.equal(duplicate.labels[0],'태어난 해의 아래 글자 안쪽');A.equal(known.labels.length,3);A(known.labels.includes('태어난 해의 아래 글자 안쪽 (2개)'));A(known.labels.includes('직접 선택한 성격 유형'));A(known.labels.includes('직접 답한 내용 · 첫 기록 날짜'));
for(const d of [{actualCurrentRunOwnerVerified:false,sourceRefs:['natal.year.hidden.甲'],typedRefs:[]},{actualCurrentRunOwnerVerified:true,sourceRefs:['forged.file.秘密','natal.next.hidden.甲','natal.day.hidden.<script>','facts.unknown'],typedRefs:['reader_context.full35.recordAction.unknown']},{actualCurrentRunOwnerVerified:true,sourceRefs:['facts.natalClashes'],typedRefs:[]}]){const a=sourceDisplay(d);A(!JSON.stringify(a).includes('秘密'));A(!JSON.stringify(a).includes('forged'));A(!JSON.stringify(a).includes('<script>'));if(d.actualCurrentRunOwnerVerified===false)A.equal(a.labels.length,0);if(d.sourceRefs.length===4){A.equal(a.labels.length,0);A.equal(a.unmapped,5)}}
console.log(JSON.stringify({status:'PASS',topics:count,sourceRefOccurrences:Refs,typedRefOccurrences:typed,rawIdentifiersInDisplay:0,unknownNotPresentedAsKnown:true}));
