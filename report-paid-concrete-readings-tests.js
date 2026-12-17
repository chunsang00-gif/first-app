'use strict';
const assert=require('node:assert/strict');
const {edit}=require('./report-paid-concrete-readings');
const input={calendar:'solar',birthDate:'1990-02-15',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const packet=require('./report-facts-node').build(input,2027);
const roles=new Map(require('./report-fact-bindings').build(packet).map(r=>[r.id,r.tenGod]));
for(const [id,topic,a,b] of [
 ['money','earning','day.hidden.壬','month.hidden.甲'],
 ['career','workstyle','year.hidden.己','day.hidden.壬'],
 ['career','teamwork','year.stem','year.hidden.丁'],
 ['career','growth','month.stem','year.hidden.己'],
 ['relationship','closeness','day.hidden.壬','day.hidden.甲']
]){
 const section={id,bodyTopics:[topic],body:['original'],evidence:[topic+': natal.'+a+'; natal.'+b+' / 해석: example']};
 const wrong=new Map(roles);wrong.delete('natal.'+a);
 assert.deepEqual(edit(section,wrong),[]);
 assert.equal(section.body[0],'original');
 assert.deepEqual(edit({...section,evidence:[]},roles),[]);
 assert.deepEqual(edit(section,roles),[topic]);
 assert(section.body[0].length>100);
 assert.deepEqual(require('./report-editorial').wordingErrors(section.body),[]);
}
console.log('PASS five source pairs and missing or mismatched evidence');
