'use strict';
// The six normal prior bodies + synthesis use existing exact source-specific
// synthetic 1983 author; this new chapter is NOT author dispatch.
const A=require('node:assert/strict'),old=require('./qa-annual-relation-normal-author');
const INPUT=Object.freeze({...old.i}),CONTEXT=Object.freeze({kind:'annual-career-repeat-access-v1',access:'unknown'});
function response(c,s){A(!c.task.chapters?.year_2027_career,'OPPOSITE_CAREER_MUST_NOT_DISPATCH_AUTHOR');return old.response(c,s);}
module.exports={INPUT,CONTEXT,response};
