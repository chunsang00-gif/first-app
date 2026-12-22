'use strict';
// Reader-facing quality gate for the FOUR independent user-entered MBTI
// preference paragraphs, not a personality diagnosis or Saju inference.
// Validate only the selected topic body; unknown type / omitted slots abstain.
const DIMENSIONS=Object.freeze({
 energy:{focus:/혼자|상호작용|대화|교류|주고받|외부|내향|외향|사람|생각을 정리/,
  code:{I:/혼자|스스로|내부|속으로|내향|자기 생각/,
        E:/대화|교류|주고받|외부|외향|사람들과|함께 이야기|상호작용/}},
 information:{focus:/정보|자료|구체|사실|연결|가능성|경험|해석|알아보|살펴보/,
  code:{S:/구체|사실|경험|확인|자료|증거|실제 사례/,
        N:/연결|가능성|해석|의미|아이디어|패턴|관계|새로운 방향/}},
 judgment:{focus:/판단|결정|선택|원칙|가치|논리|기준|영향|중요한/,
  code:{T:/논리|원칙|일관|기준|근거|규칙|이유|판단의 타당성/,
        F:/가치|사람|관계|마음|영향|배려|감정|중요하게 여/}},
 planning:{focus:/일정|계획|마감|미리|확정|조정|변경|수정|여지|열어|결정|정리/,
  code:{J:/미리|계획|마감|확정|일찍|정해|정리|완료|시한/,
        P:/여지|열어|변경|조정|수정|유연|상황에 맞|선택지를 남|가능성을 남/}}
});
const index=Object.freeze({energy:0,information:1,judgment:2,planning:3});
const chars=value=>String(value||'').normalize('NFKC').toLowerCase()
 .replace(/[^가-힣a-z0-9]/g,'');
const grams=value=>{
 const str=chars(value),out=new Set();
 for(let i=0;i+4<=str.length;i++)out.add(str.slice(i,i+4));
 return out;
};
function similarity(a,b){
 const A=grams(a),B=grams(b);
 if(A.size<20||B.size<20)return 0;
 let shared=0;
 for(const word of A)if(B.has(word))shared++;
 return shared/Math.min(A.size,B.size);
}
// Only explicit attribution of a code to the entered reader. A contrast
// may legitimately describe another preference; do not outlaw mentioning
// the other letter or infer a preferred type from ordinary Korean words.
const TYPE='[EI][SN][TF][JP]';
const INPUT_OWNER='(?:직접\\s*)?(?:입력한|입력된|입력하신|입력해\\s*주신|선택한|선택하신)';
const READER_OWNER='(?:당신|본인|사용자|고객|독자)(?:의|은|는|이|가)';
const MBTI_FIELD='(?:MBTI(?:는|가|의|로)?\\s*)?';
function directlyDeniedOrCompared(tail,{comparison=true}={}){
 // A direct contrast/denial of the cited letter is not an assertion. A
 // later unrelated disclaimer ("실제 행동은 아닙니다") never rescues it.
 const denial=/^\s*(?:선호|유형|기호|문자|쪽)?\s*(?:(?:가|이|는|은)\s*)?(?:아니(?:라|며|고|거나|라는)|아닙니다|아니에요|아니다|없습니다|해당하지\s*않)|^\s*(?:을|를)?\s*(?:선호하지\s*않|선택하지\s*않|입력하지\s*않)|^\s*(?:선호|유형|기호|문자|쪽)?\s*(?:라고|이라고)\s*(?:단정하지|판단하지|볼 수 없|말하지|확정하지)/;
 const comparative=/^\s*(?:선호|유형|쪽)?\s*(?:와는|과는|와\s*달리|과\s*달리|보다|와\s*비교|과\s*비교|와\s*구별|과\s*구별)/;
 return denial.test(tail)||(comparison&&comparative.test(tail));
}
function explicitAttributionErrors(content,type,topic){
 if(!DIMENSIONS[topic]||!/^[EI][SN][TF][JP]$/.test(type||''))return [];
 const text=String(content||'').normalize('NFKC'),errors=[];
 const typed=new RegExp('(?:'+INPUT_OWNER+'\\s*'+MBTI_FIELD+'|'+READER_OWNER+'\\s*(?:MBTI(?:는|가|의|로)?|유형(?:은|이|은)?)?\\s*)('+TYPE+')(?![A-Za-z])','gi');
 for(const m of text.matchAll(typed)){
  if(m[1].toUpperCase()!==type&&!directlyDeniedOrCompared(text.slice(m.index+m[0].length),{comparison:false}))
   errors.push('mbti_contradiction: '+topic+' explicitly attributed wrong MBTI type');
 }
 const spec=DIMENSIONS[topic],selected=type[index[topic]],opposite=Object.keys(spec.code).find(k=>k!==selected);
 const owner='(?:'+INPUT_OWNER+'\\s*'+MBTI_FIELD+'(?:'+TYPE+'\\s*(?:의|은|는|이|가)\\s*)?|'+READER_OWNER+'\\s*'+MBTI_FIELD+'(?:'+TYPE+'\\s*(?:의|은|는|이|가)\\s*)?|'+type+'\\s*의\\s*)';
 const letter=new RegExp(owner+opposite+'(?![A-Za-z])(?=\\s|[가-힣]|[^A-Za-z0-9]|$)','gi');
 // A dimension name written as J/P (or P/J) describes both
 // alternatives, not an assertion of either. An explicit selection after
 // that pair is different and must still be checked in either order.
 const pair=new RegExp(owner+'(?:'+opposite+'\\s*/\\s*'+selected+'|'+selected+'\\s*/\\s*'+opposite+')(?![A-Za-z])\\s*(?:선호\\s*)?(?:중(?:에서)?|가운데(?:에서)?|에서)\\s*'+opposite+'(?![A-Za-z])','gi');
 for(const m of text.matchAll(pair)){
  if(!directlyDeniedOrCompared(text.slice(m.index+m[0].length),{comparison:false}))
   errors.push('mbti_contradiction: '+topic+' explicitly attributed opposite preference');
 }
 for(const m of text.matchAll(letter)){
  const tail=text.slice(m.index+m[0].length);
  if(new RegExp('^\\s*/\\s*'+selected+'(?![A-Za-z])','i').test(tail))continue;
  if(!directlyDeniedOrCompared(tail,{comparison:!(/의\s*[EISNTFJP]$/i.test(m[0]))}))
   errors.push('mbti_contradiction: '+topic+' explicitly attributed opposite preference');
 }
 return [...new Set(errors)];
}
function unsupportedAttributedPreference(fields,type){
 if(!Array.isArray(fields)||!/^[EI][SN][TF][JP]$/.test(type||''))return false;
 return fields.some(field=>typeof field==='string'&&Object.keys(DIMENSIONS).some(topic=>
  explicitAttributionErrors(field,type,topic).length>0));
}
function inspect(section,type){
 if(!section||typeof section!=='object'||!/^[EI][SN][TF][JP]$/.test(type||''))
  return [];
 const errors=[],observed=[];
 for(let i=0;i<(section.bodyTopics||[]).length;i++){
  const topic=section.bodyTopics[i],spec=DIMENSIONS[topic];
  if(!spec)continue;
  const content=String(section.body?.[i]||'').trim();
  if(!content)continue; // optional null is not a licensed invented paragraph
  const selected=type[index[topic]],specific=spec.code[selected];
  if(!specific)throw Error('PAID_MBTI_READER_SOURCE_CODE_DRIFT:'+topic);
  errors.push(...explicitAttributionErrors(content,type,topic));
  if(content.length<75)
   errors.push('mbti_contradiction: '+topic+' standalone explanation too thin');
  if(!spec.focus.test(content)||!specific.test(content))
   errors.push('mbti_contradiction: '+topic+' selected preference meaning missing');
  for(const previous of observed){
   if(similarity(content,previous.content)>=0.82)
    errors.push('mbti_contradiction: repeated independent preference content: '+
     previous.topic+' / '+topic);
  }
  observed.push({topic,content});
 }
 return [...new Set(errors)];
}
module.exports={inspect,similarity,explicitAttributionErrors,unsupportedAttributedPreference};
