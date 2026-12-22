'use strict';
const assert=require('node:assert/strict');
const {classify,disabledCheckout}=require('./qa-ui-mobile-route-policy');
const base='http://127.0.0.1:1234';
const cases=[
 ['GET','/','asset'],['GET','/report-renderer.js','asset'],
 ['POST','/api/calculate','preview'],['POST','/api/report-coverage','preview'],
 ['GET','/api/checkout/config','disabled-checkout'],
 ['GET','/api/checkout/config?x=1','blocked'],['GET','/api/checkout/config/','blocked'],
 ['POST','/api/checkout/config','blocked'],['HEAD','/api/checkout/config','blocked'],
 ['GET','/api/checkout/status','blocked'],['POST','/api/checkout/start','blocked'],
 ['POST','/api/checkout/confirm','blocked'],['POST','/api/report','blocked'],
 ['GET','/api/report-status?id=x','blocked'],['POST','/api/calculate?x=1','blocked'],
 ['GET','https://other.invalid/api/checkout/config','blocked'],
 ['POST','https://other.invalid/api/calculate','blocked'],
 ['GET','https://other.invalid/image.jpg','external-asset'],
];
for(const [method,path,want] of cases)assert.equal(classify(base,method,new URL(path,base).href),want);
assert.deepEqual(disabledCheckout(),{enabled:false,productMode:'adaptive-v1'});
console.log('mobile route policy cases:',cases.length);
