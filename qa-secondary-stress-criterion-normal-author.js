'use strict';
// Existing exact money95 authored ordinary bodies and synthesis, no archive.
const A=require('node:assert/strict'),old=require('./qa-authored-money95-full-rehearsal'),man=require('./qa-authored-money95-manuscript.json');
const INPUT=Object.freeze({...old.INPUT}),CONTEXT=Object.freeze({kind:'secondary-stress-criterion-reflection-research-v1',optIn:true,existingWrittenCriterion:'yes',newRequestContradictsCriterion:'unknown',clarificationOfSpecificClauseReceived:'no'});
function response(c,s){A(!c.task.chapters?.stress,'SECONDARY_STRESS_MUST_NOT_DISPATCH_AUTHOR');return old.response(c,s,man);}
module.exports={INPUT,CONTEXT,response};
