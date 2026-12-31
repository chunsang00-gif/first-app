'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const identity=require('./report-checkpoint-identity');
const input={calendar:'solar',birthDate:'1990-06-15',birthTime:'12:00',gender:'male',mbti:'INFP',name:'offline-check'};
const env={REPORT_MODEL:'mock-restart'};
const actual=identity.signature(input,env);
const files=['report-provider-preflight.js','report-paid-core-precharge-value.js','report-buyer-work-skill-scope.js','report-buyer-decision-context-application.js','report-buyer-decision-context.js','report-paid-core-choice-application.js','report-product-coverage.js','report-paid-batch-plan.js','report-paid-core-hour-cross-pillar-audit.js','report-paid-core-hour-choice-meaning.js','report-stress-rest-continue-scope.js','report-native-fixed-reader.js','report-career-teamwork-reader-v2.js','report-relationship-closeness-reader-v2.js',
 'report-paid-career-teamwork-reader.js','report-paid-day-closeness-reader.js','report-paid-concrete-readings.js',
 'report-paid-career-decade-reading.js',
 'report-paid-interpretive-bridge.js','report-fact-bindings.js','report-calculation-integrity.js',
 'report-seasonal-evidence.js','report-stem-connections.js','report-branch-relations.js','report-reading-sample.js',
 'report-paid-mbti-information-judgment-reader.js','report-paid-mbti-dimension.js',
 'report-native-buyer-spending.js','report-paid-native-buyer-synthesis.js',
 'report-money-spending-reader-v2.js','report-paid-reader-question-domain.js',
 'report-paid-core-two-choice-value.js','report-paid-final-choice-application.js','report-kst-synthesis-headlines.js',
 'report-native-domain-readers.js','report-native-domain-reader-copy.json','report-money-earning-reader-v2.js','report-career-workstyle-reader-v2.js',
 'report-native-annual-reader.js','report-native-annual-reader-copy.json','report-annual-change-reader-v2.js',
 'report-paid-annual-integrated-scope.js','report-paid-annual-time-layer.js','report-paid-annual-reading.js',
 'report-annual-personal-plan.js','report-native-mbti-comparison.js','report-native-mbti-comparison-copy.json','report-native-buyer-recap.js',
 'report-native-relationship-pair.js','report-native-relationship-pair-copy.json','report-native-annual-domain-reader.js','report-native-annual-domain-reader-copy.json',
 'report-native-relationship-expression.js','report-paid-relationship-expression-reader.js','report-native-buyer-earning-recap.js','report-native-mbti-difference-omission.js',
 'report-native-work-stress-synthesis.js','report-native-fixed-reader-first.js','report-delivery-scope.js','report-release-gate.js','report-native-career-header.js','report-native-annual-header.js',
 'report-native-mbti-header.js','report-native-mbti-reader-copy.js','report-native-stress-reader.js','report-native-nonbuyer-money-reader.js','report-native-relationship-singleton-reader.js','report-native-career-growth-reader.js','report-paid-career-growth-reader.js','report-native-annual-domain-reader-first.js','report-native-annual-overview-context.js'];
const read=fs.readFileSync;
for(const name of files){
 try{
  fs.readFileSync=function(file,...args){
   const result=read.call(this,file,...args);
   if(typeof file==='string'&&path.resolve(file)===path.join(__dirname,name))
    return Buffer.isBuffer(result)?Buffer.concat([result,Buffer.from('\n// changed material')]):result+'\n// changed material';
   return result;
  };
  assert.notEqual(identity.signature(input,env),actual,name+' was not included in resume identity');
 }finally{fs.readFileSync=read}
}
const historical='027a08fb4df7413a17b8cb859be1605842df9bb98e51dd170e5730323686a75b';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:historical,batches:[]})},'old',input,env),/contract changed/);
// Exact previous v4 signature independently calculated from source revision
// 2d66ee1 (record-only successor does not change identity material).
const previous='555582bf9b180a23803a42b219dade7abbfc49d16c4309ed96fd77d63864dd32';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previous,batches:[]})},'previous-v4',input,env),/contract changed/);
const previousV5='2c1c14074e6e49a6542052de2a3fb1b8a65f96b2e4bb1556e6f9c1ee7f615dcb';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV5,batches:[]})},'previous-v5',input,env),/contract changed/);
// Exact v6 identities from pre-refinement b33bcff, both civil clocks.
const previousV6='6396fbce48f5a6eac7c7644adfecf8605817b411b7064c1e308fa85b7445f8e8';
const previousV6KST='7d2dd94907f9cf2dc8353b07e1324515ced8f4aa13bb321e7cf6107c1de1e182';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV6,batches:[]})},'previous-v6',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV6KST,batches:[]})},'previous-v6-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact v7 identities from pre-refinement f8e1554.
const previousV7='fe774a9bd48a2bbb2fcd5633651d1bf2a147b7eb06d6da7470a54af868bb063a';
const previousV7KST='176d6fdbbc6c2416a3a623df0ffe1203069677032f02c757dbeeef179abfaf15';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV7,batches:[]})},'previous-v7',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV7KST,batches:[]})},'previous-v7-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
const previousV8='d4a54f75dd58ada35465676b45649ab133a1f9087ed67115f15f224538f6d532';
const previousV8KST='622511e53a3634b67c569d5a27cd3ef141bf7013aa1a9222e59f1d770e5ec329';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV8,batches:[]})},'previous-v8',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV8KST,batches:[]})},'previous-v8-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
const previousV9='1d9a91d3ee4ba51789928d2b011d80bcc869f60361a7c54b5b09ac29023ad13e';
const previousV9KST='6b0bdd1373ac925788bb2c00d34470d4cea4244f9b234e14951d0bc52492e804';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV9,batches:[]})},'previous-v9',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV9KST,batches:[]})},'previous-v9-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
const previousV10='0922d5e44cc80d28bc057a5c7c59dcacc55165b3261f84834726e940f8d3c7c3';
const previousV10KST='62d69bbc5e382ba1a11bbc9055d8a4c1992d2db046455ee816b8b6fd7bc01c8c';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV10,batches:[]})},'previous-v10',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV10KST,batches:[]})},'previous-v10-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
const previousV11='ee790159e3d8e322c6f97e6ebc7c08a9180a86027b6779f062363660ac71ade9';
const previousV11KST='24ee72dd4b1d21c6767e81554d54926e49227ab3791f8d20a9605b04ad78852c';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV11,batches:[]})},'previous-v11',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV11KST,batches:[]})},'previous-v11-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact previous v12 identities before the growth manuscript revision.
const previousV12='921a140504ece29c3219227482224fb1594b691fe5ec57cd476213b8d2a37a86';
const previousV12KST='7a954b66a4c0cca930b3d53e729ef5bfd81ca4191878cb36cc71747380ab91da';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV12,batches:[]})},'previous-v12',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV12KST,batches:[]})},'previous-v12-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact v13 signatures from 2220909 before the reader-first money/synthesis revision.
const previousV13='c5c079125e4bdb08648b8ace516e877f81fa000aebbf2b9162877aca582d907f';
const previousV13KST='9daa801ac7254b24b18ab797676cf137e6f732de83403455bd8ca057281ae54e';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV13,batches:[]})},'previous-v13',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV13KST,batches:[]})},'previous-v13-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact v14 signatures from 424ea1c before coherent annual/relationship.
const previousV14='c3b00acb0c6a7a93f1a37d3c6d99e19a09d826d1640661d29a1301de154d6ea2';
const previousV14KST='c73babc8b3c142b0511081a2119b62d4b500ec6a1931936f3927b1fb739b5d85';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV14,batches:[]})},'previous-v14',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV14KST,batches:[]})},'previous-v14-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact v15 signatures from 510caa before fail-closed native header diagnostic correction.
const previousV15='28e7147c8fc2ff7a1276697a2fa4184d3fa4b71da025aa37d21ed06fa1a150c7';
const previousV15KST='96812f35d1260c7b60c5581b29635d8ceb9384ea75c16001474e9d5b786d886e';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV15,batches:[]})},'previous-v15',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV15KST,batches:[]})},'previous-v15-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact v16 signatures from b066ad0 before the combined enforced route/decade denial.
const previousV16='ce0414b3482ded74d07abce1518b7527ff0f0b6e22830571cfc7248a1bb3d074';
const previousV16KST='151eb7a16c9634279d486a1cf6544759524e45c531ec33c65f60c3b87bc44bd2';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV16,batches:[]})},'previous-v16',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV16KST,batches:[]})},'previous-v16-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact previous v17 signatures of published d6f9d9c, both calculation clocks.
const previousV17='2888d79c11a25c22c890ae81368267225f456fa73c95618a50c7e27b78675135';
const previousV17KST='afdf952b05f68dc4b7d2d711dbb7804d8c23aa916f6a8c57fd2ba54e0744174e';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV17,batches:[]})},'previous-v17',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV17KST,batches:[]})},'previous-v17-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
// Exact previous v18 signatures of published 7c827bc.
const previousV18='8f601169b45c7371d33918e43887b567f4f706ca3f14b13817688f606a738dde';
const previousV18KST='3bd622a77586e8605ffd34d5cfc0d55efb63904daf11c099a2b7f01609fd7f26';
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV18,batches:[]})},'previous-v18',input,env),/contract changed/);
assert.throws(()=>identity.resumeBatches({loadCheckpoint:()=>({identity:previousV18KST,batches:[]})},'previous-v18-kst',{...input,birthCountry:'KR',birthplace:'서울'},env),/contract changed/);
const batches=[{ids:['money','career'],sections:[]}];
const resumed=identity.resumeBatches({loadCheckpoint:()=>({identity:actual,batches})},'current',input,env);
assert.deepEqual(resumed,batches);assert.notEqual(resumed,batches);
console.log(JSON.stringify({materialFiles:files.length,oldBlocked:true,currentReadable:true,providerCalls:0}));
