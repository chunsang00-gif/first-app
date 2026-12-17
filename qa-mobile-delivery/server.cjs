const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=process.cwd(),mod=n=>require(path.join(root,n));
const dir=process.argv[2];
Object.assign(process.env,{REPORT_STORAGE_DIR:dir,PREMIUM_REPORT_PRICE_KRW:'9900',PREMIUM_ADAPTIVE_CONTRACT_APPROVED:'true',PREMIUM_PRODUCT_MODE:'adaptive-v1',PREMIUM_SALES_APPROVED:'true',PREMIUM_EDITORIAL_REVIEW_APPROVED:'true',RENDER:'true',TOSS_CLIENT_KEY:'test_gck_offline_client',TOSS_SECRET_KEY:'test_gsk_offline_merchant',TOSS_LOOKUP_SECRET_KEY:'test_sk_offline_lookup',REPORT_MODEL_URL:'',REPORT_MODEL:'gpt-6-luna',OPENAI_API_KEY:'offline-synthetic-test-placeholder-only'});
const ready=mod('report-commercial-readiness'),actual=ready.assessAdaptive;ready.assessAdaptive=()=>({...actual(),independentlyReviewedPaidManuscript:true,humanEditorialReviewStillRequired:false});
const calls=JSON.parse(fs.readFileSync(path.join(process.env.RUNNER_TEMP,'qa','private-qa-first-chapter-provider-calls.json'))).calls;
let next=0;
global.fetch=async(u,opts)=>{if(u==='https://api.openai.com/v1/responses'){
 const record=calls[next++];if(!record)throw Error('unexpected repeat');
 fs.appendFileSync(path.join(dir,'counts'),'replay\n');return new Response(JSON.stringify(record.response),{status:record.httpStatus});
}if(u!=='https://api.tosspayments.com/v1/payments/confirm')throw Error('Unexpected transport');const p=JSON.parse(opts.body);fs.appendFileSync(path.join(dir,'counts'),'confirm\n');return {ok:true,json:async()=>({orderId:p.orderId,paymentKey:p.paymentKey,totalAmount:p.amount,balanceAmount:p.amount,currency:'KRW',status:'DONE',approvedAt:'2026-12-17T01:00:00Z',cancels:null})}};

const server=http.createServer(mod('server').handler);server.listen(0,'127.0.0.1',()=>console.log(server.address().port));
