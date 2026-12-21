/* Server-side paid-report quality gate v1.0. */
const IDS=['saju_core','mbti_contradiction','decision','money','career','relationship','stress','integrated_judgment','year_2027','year_2027_money','year_2027_career','year_2027_relationship'];
const banned=['두 경우는 완전히 다릅니다','이 점이 중요합니다','기억할 필요가 있습니다','수익의 질','실제로 남는 돈','맹점'];
const vague=['현실적인 선택','흐름이 강하다','가능성이 있습니다','구조가 좋다','결과로 만든다','새로운 선택지','관심을 보이지만','시간을 쓰기로','약속할 때','계획과 말을','따져볼 수 있습니다','허술한 부분','그냥 넘기기','여러 가능성'];
const abstract=['통제할 수 있는 돈','판단 기준','선택 메커니즘','감당 가능한 범위','현실적 구조','작동 방식','통제 범위','에너지가','균형이','메커니즘','선택지','관심을 보','계획과 말','약속할 때','따져볼'];
const generic=['신중한 편입니다','책임감이 강합니다','대화를 많이 해야','안정적으로 관리','좋은 기회가 올','타고난 운명','운이 열립니다','대박 운','귀인의 도움','기운을 받아'];
const advice=['노력해야 합니다','긍정적으로 생각','마음을 열고','균형을 유지','꾸준히 노력','자신을 믿'];
const sugar=['걱정하지 않아도','잘될 것입니다','잘 풀릴','분명 좋은','행복해질','충분히 해낼','결국 잘','좋은 방향으로','희망을 가지'];
const meddling=['반드시 해야','꼭 해야','습관을 들이','주변 사람에게','마음을 내려놓','감사하는 마음','스스로를 사랑'];
const universal=['상황에 따라 다를','사람마다 다를','때로는 적극적','때로는 신중','장단점이 있','균형이 중요','소통이 중요','자기계발','성장할 수'];
const editorial=require('./report-editorial');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
// Only verify explicit stem-ten-god claims that can be matched to computed positions.
// More nuanced traditional interpretations still require human review.
const positionKeys={연간:'year',월간:'month',일간:'day',시간:'hour'};
const godTerms='비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인';
// Stage 4: narrow fact -> observed-outcome guard. A calculated symbol can
// support a traditional question but not a measured behavior, ability or
// real-life result. Match a causal assertion INSIDE ONE sentence; mere use
// of a ten-god term, a hypothetical example or an explicit denial is valid.
// This rejects known high-confidence leaps, not all semantic hallucinations.
function unsupportedSymbolicInference(report){
 const findings=[];
 const symbol=/(?:비견|겁재|식신|상관|정재|편재|정관|편관|정인|편인|재성|식상|관성|인성|비겁|통근|뿌리|오행|월령|전환월|계절|충(?:돌)?)/g;
 const bridge=/(?:있으니|있으므로|있어서|있기\s*때문에|없으니|없어서|없기\s*때문에|이라는\s*이유로|기\s*때문에|이므로|라서|덕분에|많아서|많으니|적어서|적으니|따라서)/;
 const outcome=/(?:돈(?:을|도)?\s*잘\s*(?:관리|모으|벌|불리)|돈\s*관리를\s*잘|(?:소비|지출)(?:를|을)?\s*(?:항상\s*)?(?:계획적으로|잘\s*관리)|(?:투자|사업)(?:에|에서)?\s*(?:성공|수익을\s*잘)|(?:학습|공부)(?:를)?\s*잘\s*(?:하|해)|배우는\s*속도(?:가|는)?\s*(?:빠르|빠릅)|(?:업무|직무|일처리)\s*능력(?:이|은)?\s*(?:뛰어나|뛰어납|탁월|높)|(?:일|업무)(?:을)?\s*잘\s*(?:하|해)|(?:직장|조직|회사)에서\s*(?:인정받|신뢰받)|(?:승진|합격|취업|결혼)(?:합|하|됩|하게\s*됩)|(?:연애|인간관계|관계)(?:가|는)?\s*(?:안정|좋아)|다투지\s*않|싸우지\s*않|갈등(?:이|을)?\s*없|변화에\s*(?:잘\s*)?적응|적응력(?:이|은)?\s*(?:좋|뛰어나|높)|마음(?:속|의).{0,20}두\s*(?:개|부분|중심))/;
 const denied=/(?:단정(?:할\s*수\s*없|하지\s*않)|뜻(?:은|이)?\s*아니|의미하지\s*않|증명하지\s*않|말할\s*수\s*없|확인할\s*수\s*없|판단할\s*수\s*없|보장하지\s*않|확정할\s*수\s*없)/;
 const hypothetical=/(?:가상(?:의|으로|\s*상황)|가정(?:하|하면|해서|해\s*보)|예를\s*들어|라는\s*가정)/;
 const sections=[...(report?.sections||[]),
  ...(report?.cover?[{id:'cover',title:report.cover.headline,body:[report.cover.description,...(report.cover.highlights||[]).flatMap(h=>[h.title,h.description])]}]:[]),
  ...(report?.finalJudgment?[{id:'finalJudgment',title:report.finalJudgment.headline,body:[...(report.finalJudgment.body||[]),...(report.finalJudgment.strengths||[]),...(report.finalJudgment.watchouts||[]),report.finalJudgment.closingQuestion]}]:[])];
 for(const section of sections){
  const fields=[section.title,section.keyJudgment,...(section.body||[])];
  for(const field of fields)for(const sentence of String(field||'').split(/[.!?。！？\n]+/).map(x=>x.trim()).filter(Boolean)){
   if(hypothetical.test(sentence)||denied.test(sentence))continue;
   for(const match of sentence.matchAll(symbol)){
    // Require an explicitly stated causal path from this symbol to an
    // asserted customer trait/outcome, not proximity anywhere in a paragraph.
    const tail=sentence.slice(match.index+match[0].length);
    const link=bridge.exec(tail.slice(0,65));
    if(link&&outcome.test(tail.slice(link.index+link[0].length,link.index+link[0].length+90))){
     findings.push(section.id+': unsupported real-world inference from calculated symbol');
     break;
    }
   }
  }
 }
 return [...new Set(findings)];
}


// Customer inputs contain no employment, investment, income or marriage
// history. A fluent report must not turn a calculated chart into a past
// achievement or life event. Check reader-visible text only, not evidence
// metadata; hypothetical examples and explicit non-claims remain allowed.
// This is a narrow safety check, not a proof that all prose is accurate.
function unsupportedCustomerHistory(report){
 const claims=[
  /(?:회사|직장|동료|상사|조직|고객).{0,40}(?:인정(?:을)?\s*받(?:았|아\s*왔)|신뢰(?:를)?\s*받(?:았|아\s*왔)|칭찬(?:을)?\s*받(?:았|아\s*왔))/,
  /(?:연봉|월급|소득|매출|자산|재산)(?:은|이|가|도)?\s*(?:꾸준히\s*|이미\s*)?(?:올랐|늘었|증가했|불어났)/,
  /(?:투자|사업|창업).{0,40}(?:성공했|수익(?:을|이)\s*(?:냈|났)|돈을\s*벌었)/,
  /(?:승진|이직|취업|퇴사|결혼|이혼)(?:을|를)?\s*(?:했(?:습니다|다)|한\s*경험이\s*있(?:습니다|다)|한\s*적이\s*있(?:습니다|다))/
 ];
 const nonAssertion=/(?:예를\s*들어|가정(?:하|해|하면)|만약|했다고\s*가정|했다면|했을\s*경우|일\s*수\s*있|확인할\s*수\s*없|단정할\s*수\s*없|알\s*수\s*없|증명(?:되지|할\s*수\s*없)|(?:사실|성과|결과)이\s*아닙니다)/;
 const sections=[
  ...(report?.sections||[]),
  ...(report?.cover?[{id:'cover',title:report.cover.headline,
   body:[report.cover.description,...(report.cover.highlights||[])
    .flatMap(h=>[h?.title,h?.description])]}]:[]),
  ...(report?.finalJudgment?[{id:'finalJudgment',
   title:report.finalJudgment.headline,
   body:[...(report.finalJudgment.body||[]),
    ...(report.finalJudgment.strengths||[]),
    ...(report.finalJudgment.watchouts||[]),
    ...(report.finalJudgment.routines||[]).flatMap(x=>[x?.trigger,x?.action,x?.reason]),
    report.finalJudgment.closingQuestion]}]:[])
 ];
 const errors=[];
 for(const section of sections){
  for(const field of [section?.title,section?.keyJudgment,...(section?.body||[])]){
   for(const sentence of String(field||'').split(/[.!?。！？\n]+/).map(x=>x.trim()).filter(Boolean)){
    if(nonAssertion.test(sentence))continue;
    if(claims.some(re=>re.test(sentence))){
     errors.push((section.id||'unknown')+': unsupported customer biographical history');
     break;
    }
   }
  }
 }
 return [...new Set(errors)];
}

function verifyEvidenceAgainstFacts(report,packet){
 const errors=[],warnings=[];
 const tenGods=packet?.facts?.tenGods;
 const extraSections=[{id:'cover',title:report.cover?.headline,body:[report.cover?.description,...(report.cover?.highlights||[]).flatMap(h=>[h.title,h.description])]},{id:'finalJudgment',title:report.finalJudgment?.headline,body:[...(report.finalJudgment?.body||[]),report.finalJudgment?.closingQuestion,...(report.finalJudgment?.strengths||[]),...(report.finalJudgment?.watchouts||[]),...(report.finalJudgment?.routines||[]).flatMap(r=>[r.trigger,r.action,r.reason])]}];
 const sections=[...(report.sections||[]),...extraSections];
 // Missing ten-god data must not disable independent branch fact checks.
 // The paid entry blocks such packets, but offline replay must still reject
 // fabricated branch precedence and transformation.
 if(!tenGods)return {errors:[...unsupportedSymbolicInference(report),...unsupportedCustomerHistory(report),...require('./report-branch-claims').check(report,packet),...require('./report-seasonal-claims').check(report,packet)],warnings};
 for(const section of sections){
  for(const evidence of [...(section.evidence||[]),section.title,section.keyJudgment,...(section.body||[])]){
   const text=norm(evidence);
   const re=new RegExp('(연간|월간|일간|시간)(?:의|에|은|에는|에서|\\s+){0,3}('+godTerms+')','g');
   for(const match of text.matchAll(re)){
    // In annual chapters 연간 can mean "for the year", not the natal year stem.
    // Keep explicit natal claims checked; ambiguous usage is reviewable, not a false rejection.
    if(match[1]==='연간'&&/^year_2027/.test(section.id)&&!/(?:원국|출생|태어난 해|태어난 연도|년주|연주)\s*(?:의\s*)?$/.test(text.slice(Math.max(0,match.index-20),match.index))){
     warnings.push(section.id+': ambiguous 연간; use 세운 or 원국 연간 in internal evidence');
     continue;
    }
    const position=positionKeys[match[1]];
    const calculated=tenGods[position]?.stemTenGod;
    if(calculated&&calculated!==match[2])errors.push(section.id+': '+match[1]+' '+match[2]+' conflicts with calculated '+calculated);
    else if(!calculated){
     // Without a birth hour, an hour ten-god is invented rather than uncertain.
     if(position==='hour')errors.push(section.id+': uncalculated hour-pillar ten-god claim');
     else warnings.push(section.id+': '+match[1]+' position unavailable to verify');
    }
   }
  }
 }
 // A coordinated phrase asserts the SAME ten-god at each named location.
 // Checking only the last noun misses "월간과 월지의 편관".
 const groupedPosition=/(연간|월간|일간|시간|연지|월지|일지|시지)(?:(?:\s*[·,/]\s*|\s*(?:과|와|및)\s*)(?:연간|월간|일간|시간|연지|월지|일지|시지))+(?:의|에는|에서|에|은|는|\s)*(?:지장간(?:의|에는|에)?\s*)?(비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인)/g;
 const branchKeys={연지:'year',월지:'month',일지:'day',시지:'hour'};
 for(const section of sections)for(const passage of [...(section.evidence||[]),section.title,section.keyJudgment,...(section.body||[])]){
  for(const match of norm(passage).matchAll(groupedPosition)){
   for(const position of match[0].match(/연간|월간|일간|시간|연지|월지|일지|시지/g)||[]){
    if(position==='연간'&&/^year_2027/.test(section.id))continue;
    const stemKey=positionKeys[position],key=stemKey||branchKeys[position];
    const value=tenGods[key];
    const valid=stemKey?value?.stemTenGod===match[2]:value?.hiddenStems?.some(x=>x.tenGod===match[2]);
    if(!valid)errors.push(section.id+': grouped '+position+' '+match[2]+' conflicts with calculated position');
   }
  }
 }
 // Check explicit claims about the natal month main hidden stem against the deterministic evidence.
 const monthEvidence=packet?.facts?.structuralEvidence?.monthCommand;
 if(monthEvidence){
  const stemNames={갑목:'甲',을목:'乙',병화:'丙',정화:'丁',무토:'戊',기토:'己',경금:'庚',신금:'辛',임수:'壬',계수:'癸'};
  const claim=/(?:월지|태어난 달의 지지)(?:의|에|에서|는|은|\s){0,3}(?:본기|중심 지장간)(?:는|은|이|가|으로|\s){0,3}(갑목|을목|병화|정화|무토|기토|경금|신금|임수|계수|[甲乙丙丁戊己庚辛壬癸])/g;
  for(const section of sections)for(const passage of [...(section.evidence||[]),section.title,section.keyJudgment,...(section.body||[])]){
   for(const match of norm(passage).matchAll(claim)){
    const claimed=stemNames[match[1]]||match[1];
    if(claimed!==monthEvidence.mainHiddenStem)errors.push(section.id+': month main hidden stem '+claimed+' conflicts with calculated '+monthEvidence.mainHiddenStem);
   }
  }
 }
 // Verify explicit natal stem names independently of ten-god labels.
 // A correct ten-god name does not excuse an invented stem at that position.
 const natalStems=packet?.facts?.tenGods;
 const stemAliases={갑:'甲',을:'乙',병:'丙',정:'丁',무:'戊',기:'己',경:'庚',신:'辛',임:'壬',계:'癸'};
 const namedStemClaim=/(연간|월간|일간|시간)(?:의|은|에는|에서|에|\\s+){0,3}(갑목|을목|병화|정화|무토|기토|경금|신금|임수|계수|[甲乙丙丁戊己庚辛壬癸])(?:\\s+(?:비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인))?/g;
 for(const section of sections)for(const passage of [...(section.evidence||[]),section.title,section.keyJudgment,...(section.body||[])]){
  for(const match of norm(passage).matchAll(namedStemClaim)){
   const key=positionKeys[match[1]];
   const actual=natalStems?.[key]?.stem;
   const claimed=match[2].length===2?stemAliases[match[2][0]]:match[2];
   if(actual&&actual!==claimed)errors.push(section.id+': '+match[1]+' '+match[2]+' conflicts with calculated stem '+actual);
   else if(!actual&&key==='hour')errors.push(section.id+': uncalculated hour-pillar stem claim');
  }
 }
 // Validate hidden-stem claims in the natural wording used by actual reports.
 // Multiple branch positions and explicit stem + ten-god pairings must agree
 // with the calculated fact packet, not just a generic ten-god dictionary.
 const hiddenKeys={연지:'year',년지:'year',월지:'month',일지:'day',시지:'hour'};
 const stemNames={갑목:'甲',을목:'乙',병화:'丙',정화:'丁',무토:'戊',기토:'己',경금:'庚',신금:'辛',임수:'壬',계수:'癸'};
 const hiddenClaim=new RegExp('((?:(?:연지|년지|월지|일지|시지)(?:\\s*[·,/]\\s*|\\s*(?:와|과|및)\\s*)?){1,4})(?:인\\s*[가-힣]+)?(?:의)?\\s*지장간(?:의|에는|에도|에|에서)?(?:\\s*있는)?\\s*(?:(甲|乙|丙|丁|戊|己|庚|辛|壬|癸|갑목|을목|병화|정화|무토|기토|경금|신금|임수|계수)\\s*)?('+godTerms+')','g');
 for(const section of sections)for(const passage of [...(section.evidence||[]),section.title,section.keyJudgment,...(section.body||[])]){
  for(const match of norm(passage).matchAll(hiddenClaim)){
   const stem=stemNames[match[2]]||match[2];
   for(const position of match[1].match(/연지|년지|월지|일지|시지/g)||[]){
    const key=hiddenKeys[position],known=tenGods[key]?.hiddenStems;
    if(!Array.isArray(known)){
     if(key==='hour')errors.push(section.id+': uncalculated hour-branch hidden-stem claim');
     else warnings.push(section.id+': '+position+' hidden stems unavailable to verify');
     continue;
    }
    if(!known.some(item=>item.tenGod===match[3]&&(!stem||item.stem===stem)))
     errors.push(section.id+': '+position+' 지장간 '+(match[2]?match[2]+' ':'')+match[3]+' conflicts with calculated hidden stems');
   }
  }
 }
 // Check only explicit 2027 claims against facts actually calculated for that year.
 // These classifications are expressly NOT calculated by the current fact packet.
 // A statement about missing data is valid; a positive classification is not.
 const limits=packet?.facts?.limits||[];
 const noStrength=limits.some(x=>x.includes('신강·신약·용신은 이 계산에서 판정하지 않음'));
 if(noStrength)for(const section of sections){
  const passages=[section.title,section.keyJudgment,...(section.body||[]),...(section.evidence||[])].map(norm);
  for(const passage of passages){
   const asserted=/(?:신강|신약|용신)(?:으로|이라|이라고|이다|입니다|에 해당|에 속|이기 때문에|이라서|으로 판정|으로 확정|이 뚜렷|이 강하|이 약하)/.test(passage)
    ||/(?:용신|신강|신약)(?:은|는|이|가)\s*(?:확실|분명|뚜렷|강하|약하|목|화|토|금|수|[甲乙丙丁戊己庚辛壬癸])/.test(passage);
   if(asserted&&!/(?:판정하지|계산하지|확인할 수 없|알 수 없|단정할 수 없|판단하지)/.test(passage))
    errors.push(section.id+': unsupported strength or favorable-element classification');
  }
 }
 // fortune currently provides direction/start only, not decade pillars or their ten gods.
 const fortune=packet?.fortune;
 const hasDecadePillars=Array.isArray(fortune?.decades)&&fortune.decades.length>0;
 if(fortune&&!hasDecadePillars)for(const section of sections){
  const passages=[section.title,section.keyJudgment,...(section.body||[]),...(section.evidence||[])].map(norm);
  for(const passage of passages){
   if(/(?:대운(?:이|은|에는|에서|상|의|과|으로)?).{0,16}(?:정재|편재|정관|편관|정인|편인|식신|상관|비견|겁재|[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]|목운|화운|토운|금운|수운)/.test(passage)
     && !/(?:계산하지|제공되지|확인할 수 없|알 수 없|판정할 수 없|단정할 수 없)/.test(passage))
    errors.push(section.id+': unsupported decade-fortune pillar or ten-god claim');
   if(/(?:대운(?:의|이|은|에서|으로|이므로|때문에)?).{0,15}(?:바뀌어|바뀝니다|시작되어|끝나서|들어와서|겹쳐서|충돌해서|상승하|하락하)/.test(passage)
     && !/(?:계산하지|제공되지|확인할 수 없|알 수 없|단정할 수 없)/.test(passage))
    warnings.push(section.id+': decade-fortune event needs independently calculated period');
  }
 }
 if(hasDecadePillars){
  const active=fortune.activeDecade;
  for(const section of sections){
   if(!/^year_2027/.test(section.id)&&!['cover','finalJudgment'].includes(section.id))continue;
   const passages=[section.title,section.keyJudgment,...(section.body||[]),...(section.evidence||[])].map(norm);
   for(const passage of passages){
    const godMatches=passage.matchAll(/(?:2027년(?:의|에|의\s*)?\s*)?(?:현재\s*)?대운(?:은|이|에는|의|에서|\s+){0,2}(비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인)/g);
    for(const match of godMatches){
     // Bind an explicitly dated claim to that period, not automatically to 2027.
     const before=passage.slice(0,match.index).split(/[.!?。]/).pop();
     const period=before.match(/(\d{4})\s*[~〜～–-]\s*(\d{4})년?\s*(?:[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]\s*)?$/);
     if(period){
      const start=Number(period[1]),end=Number(period[2]);
      const dated=fortune.decades.find(d=>d.startYear===start&&d.endYear===end);
      if(!dated)errors.push(section.id+': uncalculated decade period '+start+'-'+end);
      else if(dated.stemTenGod&&dated.stemTenGod!==match[1])errors.push(section.id+': '+start+'-'+end+' decade '+match[1]+' conflicts with calculated '+dated.stemTenGod);
      continue;
     }
     if(!active)warnings.push(section.id+': active decade not calculated for 2027');
     else if(active.stemTenGod&&match[1]!==active.stemTenGod)
      errors.push(section.id+': 2027 decade '+match[1]+' conflicts with calculated '+active.stemTenGod);
    }
   }
  }
 }
 // An unsupported domain-specific annual prediction must not pass merely
 // because it avoids naming a calculated ten-god or branch relation.
 const annualLabels=[packet?.facts?.annualTenGods?.stemTenGod,...(packet?.facts?.annualTenGods?.hiddenStems||[]).map(x=>x.tenGod)].filter(Boolean).join(' ');
 const annualDomains={
  year_2027_money:{related:/재성|식상|정재|편재|식신|상관/,forecast:/(?:2027년|내년).{0,30}(?:돈을 벌|수입이 늘|재물이 들어|금전운이 좋아|큰돈을 얻)/},
  year_2027_career:{related:/관성|인성|정관|편관|정인|편인/,forecast:/(?:2027년|내년).{0,30}(?:승진하|승진운|취업하|이직에 성공|직장에서 인정받)/},
  year_2027_relationship:{related:/비견|겁재|정관|편관|정재|편재/,forecast:/(?:2027년|내년).{0,30}(?:결혼하|결혼운|이별하|연인을 만나|연애운이 좋아)/}
 };
 for(const section of report.sections||[]){
  const policy=annualDomains[section.id];
  if(!policy)continue;
  const dayClash=section.id==='year_2027_relationship'&&(packet?.facts?.targetYearRelations||[]).some(x=>x.type==='충'&&x.between==='day');
  const hasDomainEvidence=policy.related.test(annualLabels)||dayClash;
  for(const paragraph of [section.title,section.keyJudgment,...(section.body||[]),...(section.evidence||[])].map(norm)){
   // Match and assess each sentence separately: a disclaimer in a later
   // sentence cannot legalize an earlier unqualified prediction.
   for(const sentence of paragraph.split(/[.!?。！？\n]+/).filter(Boolean)){
    if(!policy.forecast.test(sentence))continue;
    const qualified=/(?:단정할 수 없|예측할 수 없|확인할 수 없|의미하지 않|보장하지 않)/.test(sentence);
    if(!qualified)errors.push(section.id+': '+(hasDomainEvidence?'categorical':'unsupported')+' 2027 domain outcome prediction');
   }
  }
 }
 // Real-world future outcomes cannot be inferred from annual calculations,
 // even when the text avoids legacy expressions such as "수입이 늘어".
 // Check each sentence, including cover and synthesis, before the next API call.
 for(const finding of require('./report-annual-outcome-gate').check(report)){
  const currentPrefix=finding.section+': ';
  if(!errors.some(error=>error.startsWith(currentPrefix)&&error.includes('2027 domain outcome prediction')))
   errors.push(currentPrefix+'deterministic 2027 real-world outcome ('+finding.category+')');
 }
 const annualGod=packet?.facts?.annualTenGods?.stemTenGod;
 const relations=packet?.facts?.targetYearRelations;
 const branchPosition={연지:'year',월지:'month',일지:'day',시지:'hour'};
 for(const section of sections){
  if(!/^year_2027/.test(section.id)&&!['cover','finalJudgment'].includes(section.id))continue;
  const passages=[section.title,section.keyJudgment,...(section.body||[]),...(section.evidence||[])].map(norm);
  for(const passage of passages){
   if(annualGod){
    const yearlyGod=/(?:2027년(?:의|\s*세운|\s*연운)?|세운|연운)(?:의|에|은|에는|에서|\s+){0,3}(비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인)/g;
    for(const match of passage.matchAll(yearlyGod))if(match[1]!==annualGod)errors.push(section.id+': 2027 '+match[1]+' conflicts with calculated '+annualGod);
   }
   if(Array.isArray(relations)){
    const yearlyClash=/(?:2027년|2027년의|세운|연운).{0,30}(연지|월지|일지|시지)(?:와|과|에|에서|가|는|의|\s){0,5}(?:충돌|충이|충을|충으로|충합니다|충 관계)/g;
    for(const match of passage.matchAll(yearlyClash)){
     const pos=branchPosition[match[1]];
     const following=passage.slice(match.index+match[0].length).match(/^[^.!?。]{0,12}/)?.[0]||'';
     const denied=/^\s*(?:없|아니|발생하지|성립하지)/.test(following);
     const exists=relations.some(rel=>rel.type==='충'&&rel.between===pos);
     if(!denied&&!exists)errors.push(section.id+': unsupported 2027 clash with '+match[1]);
     if(denied&&exists)errors.push(section.id+': denied calculated 2027 clash with '+match[1]);
    }
   }
  }
 }
 for(const error of require('./report-branch-claims').check(report,packet))errors.push(error);
 for(const error of require('./report-seasonal-claims').check(report,packet))errors.push(error);
  return {errors:[...new Set([...errors,...unsupportedSymbolicInference(report),...unsupportedCustomerHistory(report)])],warnings:[...new Set(warnings)]};
}
function validate(r,packet){
 const errors=[],warnings=[];
 if(!r||!Array.isArray(r.sections))return {pass:false,errors:['sections missing'],warnings};
 const orderedIds=r.sections.map(s=>s?.id);
 if(!orderedIds.length||!orderedIds.includes('saju_core'))errors.push('core section required');
 if(orderedIds.some(id=>!IDS.includes(id))||JSON.stringify(orderedIds)!==JSON.stringify(IDS.filter(id=>orderedIds.includes(id))))errors.push('section id/order mismatch');
 r.sections.forEach((s,i)=>{
  if(!s||typeof s!=='object'){errors.push(`section ${i+1} invalid`);return}
  if(['depth-v2','concise-v1','concise-v2','concise-v3','concise-v4','concise-v5','concise-v6','concise-v7','concise-v8'].includes(r.meta?.versions?.schema)){
   const keys=Object.keys(require('./report-outline').topics[s.id]||{});
   if(!Array.isArray(s.bodyTopics)||!s.bodyTopics.length||s.bodyTopics.some(t=>!keys.includes(t))||JSON.stringify(s.bodyTopics)!==JSON.stringify(keys.filter(t=>s.bodyTopics.includes(t))))errors.push(s.id+': topics unknown or reordered');
   if(s.body?.length!==s.bodyTopics?.length||s.bodyLabels?.length!==s.bodyTopics?.length)errors.push(s.id+': topic explanations incomplete');
  }

  // Historical paid QA failure: absence of a calculated branch clash is not
  // evidence of calm relationships, hidden stress or lack of open conflict.
  // Inspect the same sentence to avoid penalizing legitimate limits such as
  // "충이 없어도 관계가 안정된다고 말할 수 없다".
  const assertions=String([s.keyJudgment,...(Array.isArray(s.body)?s.body:[])].join(' ')).split(/[.!?。\n]+/);
  for(const sentence of assertions){
   const negativeClash=/(?:충|충돌)(?:이|은|가|을)?\s*(?:없|나타나지|계산되지|확인되지)|(?:충|충돌)\s*(?:미검출|부재)/.test(sentence);
   const inventedReaction=/(?:갈등|대립|마찰|문제)(?:보다는|보다|이|은|을)?\s*(?:내면|속으로|피하|없|드러나지|적)|(?:내면|속으로)\s*(?:피로|부담|쌓|누적)/.test(sentence);
   const explicitLimit=/(?:말할 수 없|단정할 수 없|알 수 없|증명하지 않|의미하지 않|확정할 수 없)/.test(sentence);
   if(negativeClash&&inventedReaction&&!explicitLimit){
    errors.push(s.id+': missing calculated clash cannot establish personal conflict or hidden stress');
    break;
   }
  }
  // High-confidence editorial conflict: categorical thrift claim versus overspending.
  // Avoid guessing broader psychological contradictions from isolated keywords.
  if(s.id==='money'||s.id==='year_2027_money'){
   const claim=norm([s.title,s.keyJudgment,...(s.bodyLabels||[])].join(' '));
   const bodyText=norm((Array.isArray(s.body)?s.body:[]).join(' '));
   const absoluteThrift=/불필요한\s*지출(?:은|을)?\s*(?:하지\s*않|안\s*하)|(?:절대|전혀)\s*(?:충동구매|과소비)(?:를|는|는\s*)?\s*(?:하지\s*않|안\s*하)/.test(claim);
   const exceedingBudget=/(?:예산|계획|생각|예상)(?:보다|을\s*넘어|을\s*초과).{0,25}(?:많은\s*돈|큰돈|더\s*쓰|지출|구매|소비|쓸\s*수)|(?:충동구매|과소비)(?:를)?\s*(?:하|할\s*수|잦)/.test(bodyText);
   if(absoluteThrift&&exceedingBudget)errors.push(s.id+': categorical money headline conflicts with spending exception');
  }
  if(s.bodyLabels&&(!Array.isArray(s.bodyLabels)||s.bodyLabels.length!==s.body?.length||s.bodyLabels.some(x=>!norm(x))))errors.push(`${s.id}: paragraph labels incomplete`);
  if(s.mood&&!['confident','reflective','encouraging','cautious'].includes(s.mood))errors.push(`${s.id}: invalid content mood`);
  const body=Array.isArray(s.body)?s.body.join(' '):norm(s.body);
  if(!body)errors.push(`${s.id}: empty body`);
  if(!norm(s.keyJudgment))errors.push(`${s.id}: missing key judgment`);
  if(!Array.isArray(s.evidence)||!s.evidence.length)errors.push(`${s.id}: missing evidence`);
  else if(s.evidence.some(x=>!norm(x)))errors.push(`${s.id}: empty evidence item`); else if(s.evidence.some(x=>norm(x).length<8))errors.push(`${s.id}: evidence too vague`);
  // A long generic sentence is not a concrete traditional saju explanation.
  // Flag it for editorial review; don't reject legitimate free-form evidence solely
  // because it uses unfamiliar wording.
  if(Array.isArray(s.evidence)&&s.evidence.some(x=>/^(?:계산한\s*사주\s*항목의\s*설명|사주\s*근거를\s*확인|명리학적으로\s*해석)(?:입니다|했습니다|합니다)?[.!]?\s*$/.test(norm(x))))
   errors.push(s.id+': evidence is generic placeholder');
  if(Array.isArray(s.evidence)&&s.evidence.every(x=>!/(?:일간|월지|연지|일지|시지|천간|지지|십성|비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인|지장간|세운|충|목|화|토|금|수|甲|乙|丙|丁|戊|己|庚|辛|壬|癸|子|丑|寅|卯|辰|巳|午|未|申|酉|戌|亥)/.test(norm(x))))
   warnings.push(s.id+': evidence has no identifiable saju element');

 });
 // The new 35-topic catalog must not confuse filled structural slots with
 // four meaningfully different user-reported MBTI preference analyses.
 if(r.meta?.versions?.schema==='concise-v8'){
  const section=r.sections.find(x=>x?.id==='mbti_contradiction');
  const type=packet?.status==='ready'?packet.person?.mbti:r.meta?.mbti;
  if(section)errors.push(...require('./report-paid-mbti-reader-substance')
   .inspect(section,type));
 }
 // Work76: a FREE reading also cannot be sold as money/career/year
 // content or repeated in the FINAL summary. The body-stage gate stops
 // another paid call early; this final-stage check is a second boundary.
 if(packet?.status==='ready'&&packet.facts?.tenGods?.month&&
    packet.facts?.structuralEvidence?.monthCommand&&
    packet.facts?.annualTenGods?.stemTenGod){
  const final=r.finalJudgment||{};
  const summary=[...(final.body||[]),...(final.strengths||[]),
   ...(final.watchouts||[]),
   ...(final.routines||[]).flatMap(x=>[x?.trigger,x?.action,x?.reason]),
   final.closingQuestion].filter(x=>typeof x==='string'&&x.trim());
  const finished=[...r.sections,...(summary.length?[{
   id:'finalJudgment',body:summary,
   bodyTopics:summary.map((_,i)=>'final-'+i)
  }]:[])];
  errors.push(...require('./report-paid-free-copy-gate').inspect(finished,packet));
 }
 // A paid report must be bound to the exact calculation it was generated for.
 // Otherwise a valid-looking report from another customer can pass prose checks.
 if(packet?.status==='ready'){
  if(r.meta?.mbti!==packet.person?.mbti)errors.push('personalization: report MBTI differs from validated input');
  if(r.meta?.name!==packet.person?.name)errors.push('personalization: report display name differs from validated input');
  if(JSON.stringify(r.meta?.chart)!==JSON.stringify(packet.chart))errors.push('personalization: report chart differs from calculated chart');
  if(r.meta?.targetYear!==packet.targetYear?.year)errors.push('personalization: report target year differs from calculated year');
 }
 // A paid MBTI comparison cannot be a generic saju paragraph with an MBTI badge.
 // Evaluate visible analysis, never hidden evidence metadata alone.
 if(packet?.status==='ready')
  errors.push(...visibleMbtiComparisonProblems(r.sections.find(s=>s?.id==='mbti_contradiction'),packet.person?.mbti));
 const closing=String(r.finalJudgment?.closingQuestion||'');
 if(/(?:^|[.!?。]\s*)당신은\s+[^.!?。]{1,130}사람입니다(?:[.!?。]|$)/u.test(closing.trim()))
  errors.push('final judgment: unsupported personal characterization in closing');
 const readable=[r.cover?.headline,r.cover?.description,...(r.cover?.highlights||[]).flatMap(h=>[h.title,h.description]),...(r.cover?.keywords||[]),...r.sections.flatMap(s=>[s.title,s.keyJudgment,...(s.body||[]),...(s.bodyLabels||[]),...(s.evidence||[])]),...(r.finalJudgment?.body||[]),r.finalJudgment?.headline,...(r.finalJudgment?.strengths||[]),...(r.finalJudgment?.watchouts||[]),...(r.finalJudgment?.routines||[]).flatMap(x=>[x.trigger,x.action,x.reason]),r.finalJudgment?.closingQuestion].filter(Boolean);
 const all=norm(readable.join(' '));
 // Facts remain checked in internal evidence; visible prose must not require jargon.
 errors.push(...require('./report-reader-policy').errors(require('./report-reader-policy').visibleFields(r)));
 if(packet?.status==='ready'&&packet?.facts?.tenGods){
  const year=r.sections.find(x=>x.id==='year_2027');
  if(!/2027/.test([year?.title,...(year?.body||[])].join(' ')))errors.push('year_2027: reader-facing fortune omits target year');
 }
 // A seasonal annual pillar must never be sold as a January-to-December guarantee.
 // Only reject explicit full-calendar-year claims; ordinary '2027년' wording remains valid.
 if(packet?.calculationPolicy?.annualPillarBoundary==='ipchun-solar-term'){
  const seasonalClaims=[...(r.sections||[]).filter(x=>/^year_2027/.test(x.id)).flatMap(x=>[x.title,x.keyJudgment,...(x.body||[]),...(x.evidence||[])]),...(r.finalJudgment?.body||[])];
  for(const passage of seasonalClaims){
   const t=norm(passage);
   if(/(?:2027년\s*)?(?:1월\s*1일|1월부터|연초부터).{0,45}(?:정미|丁未|세운)/.test(t)
      ||/(?:정미|丁未|세운).{0,45}(?:1월\s*1일부터|1월부터|12월\s*31일까지|양력\s*1년\s*내내)/.test(t))
    errors.push('2027: annual pillar incorrectly applied to full Gregorian year');
  }
 }
 // Claims of location/time correction are forbidden when the calculation did not do it.
 if(packet?.calculationPolicy?.birthplaceUsedForCalculation===false||packet?.calculationPolicy?.solarTermClock==='Asia/Seoul'){
  const passages=[...(r.sections||[]).flatMap(x=>[x.title,x.keyJudgment,...(x.body||[]),...(x.evidence||[])]),r.cover?.headline,r.cover?.description,...(r.finalJudgment?.body||[])];
  for(const passage of passages){
   const t=norm(passage);
   if(/(?:출생지|출생도시|경도|진태양시|태양시|지역별\s*시차).{0,30}(?:보정(?:했|하여|한|되어|됐|을\s*적용)|반영(?:했|하여|한|되어|됐))/.test(t)
    && !/(?:않았|않습니다|미적용|하지\s*않|적용하지|반영하지|보정하지)/.test(t))
    errors.push('calculation: unsupported birthplace or solar-time correction claim');
  }
 }
 const factCheck=verifyEvidenceAgainstFacts(r,packet);errors.push(...factCheck.errors);warnings.push(...factCheck.warnings);
 errors.push(...editorial.wordingErrors(readable));
 for(const section of r.sections){
  const paragraphs=section.body||[];
  const boilerplate=paragraphs.filter(p=>/사주에서는|모습으로 읽습니다|과정으로 읽습니다/.test(p)).length;
  if(boilerplate>=4)errors.push(section.id+': repeated interpretation boilerplate');
 }
 const issues=require('./report-heading-review').issues(r);
 for(const issue of issues)if(issue.reason==='abstract headline without concrete meaning')errors.push(issue.reason);
 // Internal evidence legitimately contains canonical source paths and QA
 // identifiers. Only reader-visible prose may fail for exposing those names;
 // source facts are validated independently by verifyEvidenceAgainstFacts().
 if(require('./report-reader-policy').visibleFields(r).some(x=>/(?:[A-Za-z]+_){1,}[A-Za-z]+|undefined|\[object Object\]/.test(String(x||''))))
  errors.push('internal field leaked into prose');
 if(readable.some(x=>/([가-힣]{2,})\s+\1(?=[\s,.!?]|$)/.test(x)))errors.push('duplicated adjacent word');
 if(readable.some(x=>/\uFFFD/.test(x)))errors.push('invalid text encoding');
 // An individually cautious sentence is legitimate; a paid report dominated by the
 // same broad "cannot know" ending across unrelated chapters is not.
 const broadCaveat=/(?:이|그|해당)\s*자료(?:만으로|로는)|(?:원국|사주)(?:만으로|로는)|(?:정할|알|평가할|확정할|단정할)\s*수\s*(?:는\s*)?없(?:습니다|다)/;
 const caveatChapters=r.sections.filter(s=>(s.body||[]).some(p=>broadCaveat.test(String(p))));
 if(caveatChapters.length>=5)errors.push('repeated generic limitations across '+caveatChapters.length+' chapters; replace with supported analysis rather than repeated disclaimers');
 // Evidence reuse is a stronger sign of chapter padding than shared vocabulary.
 // Ignore short generic anchors; reject a substantive evidence sentence copied
 // into multiple chapters even when the body text is rewritten.
 const evidenceOwners=new Map();
 for(const section of r.sections){
  for(const item of section.evidence||[]){
   const key=norm(item).replace(/[.!?。！？]+$/,'');
   if(key.length<24)continue;
   const previous=evidenceOwners.get(key);
   if(previous&&previous!==section.id)errors.push('reused evidence across chapters: '+previous+' / '+section.id);
   else evidenceOwners.set(key,section.id);
  }
 }
 const seenSentences=new Map();
 for(const section of r.sections){for(const paragraph of section.body||[]){for(const sentence of String(paragraph).split(/(?<=[.!?])\s+/)){const t=norm(sentence);if(t.length<28)continue;const owner=seenSentences.get(t);if(owner)errors.push('repeated body sentence: '+owner+' / '+section.id);else seenSentences.set(t,section.id)}}}

 const prose=norm(r.sections.map(s=>[s.title,...(s.bodyLabels||[]),...(Array.isArray(s.body)?s.body:[s.body]),s.keyJudgment].join(' ')).join(' ')+' '+(r.finalJudgment?.body||[]).join(' ')+' '+(r.finalJudgment?.closingQuestion||''));
 if(/[\u3400-\u4dbf\u4e00-\u9fff]/.test(prose)){for(const section of r.sections){const passage=norm([section.title,section.keyJudgment,...(section.bodyLabels||[]),...(section.body||[])].join(' '));if(/[\u3400-\u4dbf\u4e00-\u9fff]/.test(passage))errors.push(section.id+': unnecessary Hanja in general-audience prose')}if(/[\u3400-\u4dbf\u4e00-\u9fff]/.test(norm([r.finalJudgment?.closingQuestion,...(r.finalJudgment?.body||[])].join(' '))))errors.push('Hanja in final conclusion')}
 banned.forEach(x=>{if(all.includes(x))errors.push(`banned tail/filler: ${x}`)});
 vague.forEach(x=>{if(all.includes(x))warnings.push(`vague phrase review: ${x}`)}); abstract.forEach(x=>{if(all.includes(x))warnings.push(`abstract wording review: ${x}`)});
 generic.forEach(x=>{if(all.includes(x))warnings.push(`generic/cliche phrase review: ${x}`)}); advice.forEach(x=>{if(all.includes(x))warnings.push(`generic advice review: ${x}`)}); sugar.forEach(x=>{if(all.includes(x))errors.push(`unsupported positive framing: ${x}`)}); meddling.forEach(x=>{const text=x==='주변 사람에게'?all.replace(/주변 사람에게\s*(?:어떤\s*)?(?:미칠\s*)?영향(?:을|이|은|도)?/gu,''):all;if(text.includes(x))errors.push(`overreaching advice: ${x}`)}); universal.forEach(x=>{if(all.includes(x))errors.push(`could-apply-to-anyone wording: ${x}`)});
 // Two chapters with the exact same substantive central conclusion are
 // already duplicate paid content, regardless of which topic they belong to.
 // Normalize harmless whitespace/punctuation but not meaning-bearing words.
 const conclusionOwners=new Map();
 for(const section of r.sections.filter(Boolean)){
  const key=norm(String(section.keyJudgment||'')).replace(/[\s.,!?~·:;“”"'‘’()[\]{}]+/g,'').trim();
  if(key.length<16)continue;
  const prior=conclusionOwners.get(key);
  if(prior&&prior!==section.id)errors.push('duplicated chapter key judgment: '+prior+' / '+section.id);
  else conclusionOwners.set(key,section.id);
 }
 const inspectedSections=r.sections.filter(Boolean);
 const sectionTexts=inspectedSections.map(s=>norm((Array.isArray(s.body)?s.body.join(' '):s.body)+' '+s.keyJudgment));
 const tokens=s=>new Set(norm(s).split(/[^가-힣A-Za-z0-9]+/).filter(x=>x.length>=3));
 const similarity=(a,b)=>{const A=tokens(a),B=tokens(b);if(!A.size||!B.size)return 0;const common=[...A].filter(x=>B.has(x)).length;return common/Math.max(1,Math.min(A.size,B.size))};
 for(let i=0;i<sectionTexts.length;i++)for(let j=i+1;j<sectionTexts.length;j++){const sim=similarity(sectionTexts[i],sectionTexts[j]);if(sim>.58)errors.push(`section insight overlap: ${inspectedSections[i].id} / ${inspectedSections[j].id}`);else if(sim>.45)warnings.push(`section similarity review: ${inspectedSections[i].id} / ${inspectedSections[j].id}`)}
 // Catch a semantic thesis recycled through unrelated chapters, even with new nouns.
 // Require both halves of a motif in the same section; single shared words are not evidence.
 const recycledMotifs=[
  {name:'logic-and-proof',a:/논리|근거|이유|설명/,b:/납득|확인|검토|질문/},
  {name:'responsibility-and-rules',a:/책임|규칙|절차|기준/,b:/확인|설명|납득|검토/}
 ];
 for(const motif of recycledMotifs){
  const owners=r.sections.filter(s=>{
   const prose=norm([s.keyJudgment,...(s.body||[])].join(' '));
   return motif.a.test(prose)&&motif.b.test(prose);
  }).map(s=>s.id);
  // Five distinct chapters repeating the same causal explanation is not 12 insights.
  if(owners.length>=5)errors.push('cross-chapter recycled thesis ('+motif.name+'): '+owners.join(' / '));
  else if(owners.length===4)warnings.push('cross-chapter motif review ('+motif.name+'): '+owners.join(' / '));
 }
 // Paid QA regression: money, career and relationship must not sell the
 // same central thesis as three distinct insights. Inspect key judgments only,
 // so ordinary shared vocabulary in explanatory body text remains permissible.
 const customerDomains=new Set(['money','career','relationship','year_2027_money','year_2027_career','year_2027_relationship']);
 for(const motif of recycledMotifs){
  const owners=r.sections.filter(section=>{
   if(!customerDomains.has(section.id))return false;
   const thesis=norm(section.keyJudgment||'');
   return motif.a.test(thesis)&&motif.b.test(thesis);
  }).map(section=>section.id);
  if(owners.length>=3)errors.push('cross-domain recycled key judgment ('+motif.name+'): '+owners.join(' / '));
 }
 // Compare the central conclusions across distinct customer domains even
 // when they do not contain either hard-coded recycled motif.
 // Only reject near-identical content words; related technical vocabulary alone
 // is not enough to declare two different interpretations the same.
 const domainSections=r.sections.filter(ch=>customerDomains.has(ch.id));
 const thesisWords=ch=>new Set(norm(ch.keyJudgment||'').split(/[^가-힣A-Za-z0-9]+/).filter(word=>word.length>=3&&!/^(?:2027년|올해는|평소에|사주에서|때문에|하지만|그리고|그렇지만)$/.test(word)));
 for(let i=0;i<domainSections.length;i++)for(let j=i+1;j<domainSections.length;j++){
  const left=thesisWords(domainSections[i]),right=thesisWords(domainSections[j]);
  if(left.size<5||right.size<5)continue;
  const intersection=[...left].filter(word=>right.has(word)).length;
  const overlap=intersection/Math.min(left.size,right.size);
  if(intersection>=5&&overlap>=0.85)errors.push('cross-domain near-identical key judgment: '+domainSections[i].id+' / '+domainSections[j].id);
 }
 // Annual domain assertions require more than a named ten-god. Flag observed
 // overreach from paid QA, not the traditional vocabulary itself.
 for(const section of r.sections.filter(s=>/^year_2027/.test(s.id))){
  const body=norm([section.keyJudgment,...(section.body||[])].join(' '));
  if(/식상.{0,25}(?:두드러지지|약하|적으|부족하).{0,85}(?:돈을 새롭게 벌기보다|수입보다|지출 통제|자원 관리)/.test(body))
   errors.push(section.id+': unsupported earnings inference from food-god presence');
  if(/(?:충(?:돌)?|합충|관계).{0,25}(?:없|계산되지|나타나지).{0,75}(?:큰 변화가 없|변화가 약하|책임.*관리)/.test(body))
   warnings.push(section.id+': absence of calculated clash alone does not support an annual-domain conclusion');
 }
 const yearIds=new Set(['year_2027','year_2027_money','year_2027_career','year_2027_relationship']);
 r.sections.filter(s=>yearIds.has(s.id)).forEach(s=>{const t=norm((Array.isArray(s.body)?s.body.join(' '):s.body)+' '+s.keyJudgment);if(!/(2027|올해|평소|기존|더 |강해|약해|달라|변화|비교|반복|유지)/.test(t))errors.push(`${s.id}: 2027 comparison missing`);if(/(반드시|확실히|틀림없이).{0,12}(합격|이직|취업|연애|결혼|수입|돈|성공)/.test(t))errors.push(`${s.id}: deterministic event prediction`)});
 // Conservative paraphrase detection: catch near-identical conclusions even when
 // a small set of interchangeable expressions has been substituted.
 const canonicalJudgment=value=>norm(value)
  .replace(/판단을 내리|결정을 내리|결론을 내리/g,'결정하')
  .replace(/검토하|살펴보|확인하/g,'확인하')
  .replace(/책임 범위|책임의 범위|맡는 책임/g,'책임')
  .replace(/정보공유(?:하는)?\s*시점/g,'정보공유시점')
  .replace(/확인해야\s*합니다/g,'확인합니다')
  .replace(/정보 공유|정보를 공유|정보 전달/g,'정보공유')
  .replace(/시간 배분|시간을 배분|시간 분배/g,'시간배분')
  .replace(/\s+/g,'')
  .replace(/[.,!?。！？]/g,'');
 const canonicalOwners=new Map();
 for(const section of r.sections){
  const canonical=canonicalJudgment(section.keyJudgment);
  if(canonical.length<10)continue;
  const previous=canonicalOwners.get(canonical);
  if(previous)errors.push('paraphrased judgment repeated: '+previous+' / '+section.id);
  else canonicalOwners.set(canonical,section.id);
 }
 const judgments=r.sections.filter(Boolean).map(s=>norm(s.keyJudgment));
 for(let i=0;i<judgments.length;i++)for(let j=i+1;j<judgments.length;j++){
  const a=new Set(judgments[i].split(' ').filter(x=>x.length>2)),b=new Set(judgments[j].split(' ').filter(x=>x.length>2));
  const overlap=[...a].filter(x=>b.has(x)).length/Math.max(1,Math.min(a.size,b.size));
  if(overlap>.72)errors.push(`repeated judgment: ${IDS[i]} / ${IDS[j]}`);
 }
 if(['depth-v2','concise-v1','concise-v2','concise-v3'].includes(r.meta?.versions?.schema)&&r.cover){const h=r.cover.highlights;if(!Array.isArray(h)||h.length!==3||new Set(h.map(x=>x.sectionId)).size!==3||h.some(x=>!IDS.includes(x.sectionId)||!norm(x.title)||!norm(x.description)))errors.push('cover selected highlights incomplete');}
 if(r.cover){if(!norm(r.cover.headline)||!norm(r.cover.description)||!Array.isArray(r.cover.keywords)||r.cover.keywords.length<3)errors.push('cover incomplete');if(new Set(r.cover.keywords).size!==r.cover.keywords.length)errors.push('cover keywords repeat');const coverHeadline=norm(r.cover.headline);if(r.sections.some(s=>norm(s.title)===coverHeadline||norm(s.keyJudgment)===coverHeadline))errors.push('cover repeats a card');}
 if(r.finalJudgment?.routines&&r.finalJudgment.routines.some(x=>!norm(x.trigger)||!norm(x.action)||!norm(x.reason)))errors.push('final routine incomplete');
 // A final paragraph cannot re-sell an already delivered interpretation.
 errors.push(...require('./report-interpretation-overlap').synthesisRepetition(r));
 if(!Array.isArray(r.finalJudgment?.body)||!r.finalJudgment.body.length)errors.push('final body missing');
 if(!norm(r.finalJudgment?.closingQuestion))errors.push('final conclusion missing');
 else if(/[?？]|(?:까요|습니까|무엇인가|어떠한가)\s*[.!。]?\s*$/.test(norm(r.finalJudgment.closingQuestion)))errors.push('final conclusion must not ask a question');
 else if(/^(?:이|본) 보고서는|^(?:이|본) 해석은|^전통 사주 해석|^사주와 MBTI는|참고\s*(?:자료|용)|실제\s*(?:사건|미래).*예측|결과를\s*보장하지/.test(norm(r.finalJudgment.closingQuestion)))errors.push('final conclusion is disclaimer instead of personal insight');
 if((r.finalJudgment?.afterClosingText||'')!=='')errors.push('text after final conclusion is forbidden');
 return {pass:errors.length===0,errors:[...new Set(errors)],warnings,issues};
}
function visibleMbtiComparisonProblems(comparison,mbti){
 if(!/^[EI][NS][FT][JP]$/.test(mbti||''))return [];
 const errors=[];
  const visible=norm([comparison?.keyJudgment,...(comparison?.body||[])].join(' '));
  const enteredType=new RegExp('(?:^|[^A-Z])'+mbti+'(?=$|[^A-Z])','i');
  const preference=/(?:선호|먼저\s*(?:살피|보는|고려)|편하게\s*느끼)/;
  const mbtiSource=/(?:MBTI|성격\s*유형|감각형|직관형|사고형|감정형|판단형|인식형|내향|외향)/i;
  const sajuSource=/(?:사주|원국|일간|월지|월간|일지|십성|지장간|비견|겁재|식신|상관|편재|정재|정관|편관|편인|정인|태어난\s*(?:달|날|해|시간)의\s*(?:겉|안|아랫글자|상징))/;
  const relation=/(?:비교|반면|다르게|다른\s*질문을\s*다[루룹]|차이|겹치|같은 상황|한편|그러나|일치|어긋|서로|함께 놓|둘 다|두 해석)/;
  const hasMbtiSource=part=>mbtiSource.test(part)||(enteredType.test(part)&&preference.test(part));
  if(!hasMbtiSource(visible)&&!/(?:정보\s*(?:처리|탐색))/.test(visible))
   errors.push('mbti comparison: visible MBTI preference interpretation missing');
  if(!sajuSource.test(visible))
   errors.push('mbti comparison: visible calculated saju comparison missing');
  const comparisonParagraphs=[comparison?.keyJudgment,...(comparison?.body||[])].filter(Boolean);
  const linked=comparisonParagraphs.some(part=>hasMbtiSource(part)&&sajuSource.test(part)&&relation.test(part));
  if(!linked)errors.push('mbti comparison: no explicit relation between the two interpretations');
 return errors;
}
module.exports={IDS,validate,verifyEvidenceAgainstFacts,visibleMbtiComparisonProblems,forbiddenPhrases:[...new Set([...banned,...vague,...abstract,...generic,...sugar,...meddling,...universal,...editorial.awkwardPhrases])]};


