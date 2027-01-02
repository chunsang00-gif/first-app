'use strict';
// Isolated, keyless, loopback-only demo. Test owner cookie, NOT production auth.
// No merchant/payment/reserve/provider route; no caller-supplied plan or report.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),C=require('node:crypto'),N=require(path.join(process.env.NORMAL_RUNTIME,'report-full35-normal-distinct-contract-depth-v11')),labels=require(path.join(process.env.NORMAL_RUNTIME,'qa-prospective-intake-api-v11')).ui.cards,extras=require('./extra-fields'),{currentGraph}=require('./current-graph');
const random=()=>C.randomBytes(24).toString('hex'),shape=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const deny=code=>({status:'HOLD',code,productMode:N.PRODUCT_MODE,reserveAllowed:false,purchaseEnabled:false,normalActivation:false,saleApproved:false});
function offline(){return process.env.NODE_ENV==='test'&&!Object.keys(process.env).some(k=>/^(RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(_|$)/.test(k))}
function startLoopback(){if(!offline())throw Error('FULL35_REVIEW_OFFLINE_ONLY');return new Promise((resolve,reject)=>{
 const sessions=new Map();const server=http.createServer((req,res)=>{
 const origin='http://127.0.0.1:'+server.address().port,send=(status,body,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(body))};
 if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!=='127.0.0.1:'+server.address().port)return send(403,deny('LOOPBACK_ONLY'));
 if(req.method==='GET'&&req.url==='/normal-full35'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"});return res.end(fs.readFileSync(path.join(__dirname,'draft.html')));}
 if(req.method!=='POST'||!['/normal-full35/intake','/normal-full35/review','/normal-full35/pre-reserve','/normal-full35/generate'].includes(req.url))return send(404,deny('NO_PRODUCTION_OR_PAYMENT_ROUTE'));
 if(req.headers.origin!==origin)return send(403,deny('SAME_ORIGIN_REQUIRED'));
 if(!/^application\/json(?:;|$)/i.test(String(req.headers['content-type']||'')))return send(415,deny('JSON_REQUIRED'));
 const cookies=String(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith('full35qa=')).map(x=>x.slice(9));let key=cookies.length===1?cookies[0]:null,session=sessions.get(key),newCookie=null;
 if(!session||Date.now()>=session.expiresAt){if(req.url!=='/normal-full35/intake')return send(403,deny('SERVER_SESSION_REQUIRED'));key=random();session={owner:Symbol('loopback-test-owner'),expiresAt:Date.now()+20*60*1000};sessions.set(key,session);newCookie='full35qa='+key+'; Path=/normal-full35; HttpOnly; SameSite=Strict; Max-Age=1200';}
 let bytes=0,chunks=[],overflow=false;req.on('data',buf=>{if(overflow)return;bytes+=buf.length;if(bytes>65536){overflow=true;return send(413,deny('INPUT_TOO_LARGE'));}chunks.push(buf)});
 req.on('end',async()=>{if(overflow)return;try{const x=JSON.parse(Buffer.concat(chunks).toString('utf8'));let result,status=409;
 if(req.url==='/normal-full35/intake'){
  if(!shape(x,['input']))return send(400,deny('INVALID_INTAKE_REQUEST'));result=N.beginIntake(session.owner,x.input);if(result.intakeId){status=200;result={...result,groups:result.groups.map(g=>({...g,answerFields:structuredClone(labels[g.id]?.answerFields??extras[g.id]??g.answerFields??[])}))};}
 }else if(req.url==='/normal-full35/review'){
  if(!shape(x,['intakeId','input','context']))return send(400,deny('INVALID_REVIEW_REQUEST'));session.review=null;result=N.prepareReview(session.owner,x.intakeId,x.input,x.context);if(result.code==='CONDITIONAL_35_ONLY')session.review=result;status=200; // Review, never approval.
 }else if(req.url==='/normal-full35/pre-reserve'){
  if(!shape(x,['reviewId','reviewDigest','input','context']))return send(400,deny('INVALID_PRE_RESERVE_REQUEST'));result=N.preReserve(session.owner,x);
 }else{
  if(!shape(x,['reviewId','reviewDigest','input','context']))return send(400,deny('INVALID_GENERATION_REQUEST'));result=await N.generateKeylessNormal(session.owner,x);if(result.code==='NORMAL_FULL35_DRAFT_INDEPENDENT_REVIEW_REQUIRED'){const extension=currentGraph(x,session.review,result);if(!extension)return send(409,deny('READER_CORE_GRAPH_BINDING_MISMATCH'));result={...result,readerCoreSupplementGraph:extension};}
 }
 if(result.reserveAllowed!==false||result.purchaseEnabled!==false||result.normalActivation!==false)return send(500,deny('FEATURE_OFF_GUARD'));
 return send(status,result,newCookie?{'Set-Cookie':newCookie}:{});
 }catch{return send(400,deny('INVALID_JSON_OR_REQUEST'))}});
 });
 server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve(server));
 })}
module.exports=Object.freeze({startLoopback});
if(require.main===module)startLoopback().then(s=>console.log(JSON.stringify({origin:'http://127.0.0.1:'+s.address().port,review:'/normal-full35',offline:true,purchaseEnabled:false}))).catch(e=>{console.error(e.message);process.exitCode=1});
