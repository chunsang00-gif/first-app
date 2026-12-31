'use strict';
// Synthetic QA-only author. Prior source-specific authored rows are shared with
// the integrated-development test, never obtained from saved report/checkpoint.
const prior=require('./qa-integrated-shared-output-normal-author');
const INPUT=prior.INPUT;
const CONTEXT={kind:'decision-same-recurring-output-evidence-v1',comparisonScope:'hypothetical-same-recurring-output-same-known-criterion-v1',optionA:{resultMeetsKnownCriterion:'yes',repeatResourcesReady:'unknown'},optionB:{resultMeetsKnownCriterion:'unknown',repeatResourcesReady:'yes'}};
function responseFor(c,s,row){
 if(row)return {chapters:{decision:{title:'두 방식에서 확인한 사실',keyJudgment:'두 방식에서 확인한 사실이 다르면 어느 쪽이 앞선다고 볼 수 없습니다.',mood:'reflective',paragraphs:{approach:{label:row.label,text:row.text,basis:{refs:row.sourceRefs.slice(),interpretation:row.interpretation,condition:row.condition,limit:row.limit}},followthrough:null}}},cover:null,finalJudgment:null};
 return prior.responseFor(c,s);
}
module.exports={INPUT,CONTEXT,responseFor};
