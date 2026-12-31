'use strict';
// QA-only focused editorial preflight. This never loads the server adapter,
// generates a chapter, calls a provider, approves a sale, or substitutes for
// the eventual exact whole-report decoder/QA. Synthetic scaffold is not a
// delivered manuscript and all non-closure checks remain for the real report.
const {validateShape}=require('./report-server-contract');
const {validate}=require('./report-quality-node');
const shapeClosingErrors=new Set(['closing conclusion required','closing conclusion must not be a question','text after closing conclusion forbidden']);
const qualityClosingErrors=new Set(['final conclusion missing','final conclusion must not ask a question','final conclusion is disclaimer instead of personal insight','text after final conclusion is forbidden']);
function check(finalJudgment){
 const report={
  meta:{},
  sections:[{id:'saju_core',title:'검증 원고',keyJudgment:'계산의 범위를 확인합니다.',body:['이 원고는 검증용입니다.'],evidence:['전통적인 뜻의 근거를 비교합니다.']}],
  cover:{headline:'검증 표지',description:'검증용 표지입니다.',keywords:['첫째','둘째','셋째']},
  finalJudgment
 };
 const shapeErrors=validateShape(report).errors.filter(e=>shapeClosingErrors.has(e));
 const qualityErrors=validate(report).errors.filter(e=>qualityClosingErrors.has(e));
 return {closurePass:shapeErrors.length===0&&qualityErrors.length===0,shapeErrors,qualityErrors,wholeReportValidated:false,saleApproved:false};
}
module.exports={check};
