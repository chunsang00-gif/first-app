# 협업 진행 기록

출시 절차는 [AGENTS.md](AGENTS.md), 목표와 판정은 [ARCHITECT.md](ARCHITECT.md)와 [DONE.md](DONE.md)를 따른다. [LAUNCH_PLAN.md](LAUNCH_PLAN.md)는 기존 제품 결정과 출시 증거를 보존한다. 이 파일에는 실행 사실과 다음 인수인계만 적는다. 한 회차가 끝날 때 후보 SHA, 자동 검사, 실제 원고, 브라우저, 독립 재검사, 출시 판정, 다음 단일 작업을 갱신한다. 비밀값·결제 데이터·실제 고객 자료를 넣지 않는다.

## 2026-12-21: 역할 분리와 실행 경로

- 설계·개발·콘텐츠·UI·독립 QA의 작업 분리 및 변경에 참여하지 않은 최종 검수. 직전 코드 후보 `7d96bdb`의 응답 지연, 연간 단정, 한국어 입력 안내와 HTTP 스모크를 독립 체크아웃에서 확인했다.
- GPT-6.3 Astra와 Persistent 옵션은 선택 목록에 있었으나 이 Codex 계정에서는 실제 시작이 거절됐다. 동작이 확인된 기본 Codex 에이전트로 분담한다. 런타임이 지원하는 경우 일반 작업은 중간 추론, 복합 검증은 한정된 고성능 추론을 사용하되 모델과 추론이 확인되지 않은 회차에는 추정하지 않는다. 유료 API로 우회하지 않는다.
- 비대화형 Codex CLI 설치는 확인했다. 여러 역할의 실제 실행은 담당별 Codex 에이전트에서, 재개는 예약 회차에서 한다. 예약 사이 상시 프로세스는 검증되지 않았다. 예약은 미완료 작업만 이어가며 비용 승인이나 입력 부족이면 보류하고 무의미한 재시도는 하지 않는다.
- `node team-quality-runner.js`는 먼저 전체 자동 검사와 HTTP 스모크를 실행하고 브라우저 의존성이 있으면 화면 검사도 실행한다. 코드 실패는 REWORK, 원고·독립 판정 등 수동 게이트가 남으면 HOLD다. 깨끗한 동일 SHA가 아니면 합격 증거로 사용하지 않는다. 배포·결제·실제 모델 호출은 하지 않는다.
- UI 자동화는 로컬 앱의 320·390px 화면, 출생시간 경계 오류, 확인, 무료 결과를 확인한다. 실제 iPhone이나 유료 수령·재열람을 대신하지 않는다. 현 개발 환경에서는 Chromium이 없어 실제 브라우저 판정은 보류다. 지정 작업 브랜치용 GitHub Actions 정의는 원격 실행 전까지 검증되지 않았다.
- **출시 HOLD.** 최신 실물 원고의 12챕터·35항목 품질, 모바일 유료 전달·재열람, 실제 운영 게이트는 미확인이다. 기존 가변형 상품을 고정 구성이 이미 충족됐다고 판정하지 않는다.

## 2026-12-21 22:35 KST: 첫 자동 개발 회차

- 이번 회차는 요청 직후 자동화에서 시작했다. 23:30 KST 정기 예약 회차가 사용자의 추가 메시지 없이 시작·재개하는지는 별도 기록으로 검증한다.
- 첫 발행: 로컬 소스 후보 `016771e8d112fac069d842efe1071ca0a8f8299d`와 동일한 Git 트리를 [작업 브랜치](https://github.com/chunsang00-gif/first-app/tree/tori/saju-team-quality-20261221)의 [커밋 `6a41dfa`](https://github.com/chunsang00-gif/first-app/commit/6a41dfa66479fc68456d303ed27369ed513c15ca)에 반영했다. 운영 브랜치는 그대로다.
- 독립 재검사: 깨끗한 별도 체크아웃의 `016771e`에서 러너 자체 검사, 전체 npm 테스트, 앱 HTTP 스모크 통과. 브라우저 의존성이 없는 개발 환경에서 실제 Chrome 검사는 실행하지 못했다. 판정은 기술 PASS / 출시 HOLD.
- 이번 자동 회차 수정: team-quality-runner.js, BUILDER.md, 팀 CI 설정을 변경했다. Playwright가 설치한 프로젝트·계정 Chromium을 확인하고 시스템 Chromium으로 대체하며, 브라우저가 없으면 HOLD한다. 경로 우선순위·대체·미발견 자체 검사 통과. CI는 브라우저 화면 증거가 없으면 통과시키지 않는다. 다음 회차는 작업 브랜치의 CI 결과를 확인하고 첫 실제 모바일 브라우저 실패가 있으면 재현·수정한다. 아직 원고 전문은 최신 생성본으로 확인하지 못했다. 앱의 12챕터·35항목 품질은 합격으로 표시하지 않는다.
- 회차 종료 증거: 로컬 코드 후보 `63a8b76162cc000e036d75eec7d84557f7d01c73`와 동일한 트리를 [GitHub `c0a9f15`](https://github.com/chunsang00-gif/first-app/commit/c0a9f150be1242b6d435ddad05019af59369fc48)에 반영했다. 러너 자체 검사·전체 npm 테스트·앱 HTTP 스모크 PASS. 판정 HOLD: 모델 원문과 브라우저 미확인. 공식 Playwright 패키지는 설치했으나 Chromium 다운로드가 HTTP 403으로 거부됐다. GitHub 작업 브랜치의 Actions 실행 기록 또한 아직 확인되지 않았다.
- 재개: 23:30 KST 예약 회차에서 이 기록을 읽고 먼저 GitHub Actions 실행 기록을 다시 확인한다. 실제 브라우저 증거가 아직 없으면 이미 실패한 설치를 반복하지 않는다. 병행 가능한 실제 품질 과제는 외부 회사 규정을 인용한 조건부 안내까지 연간 사건 보장으로 오인하는 반례를 정상 보고서 검증 경로에서 재현하고, 안전한 확정 예측 차단을 유지하면서 판정 원인을 좁히는 것이다. 실물 원고 검수·결제·배포는 승인과 증거 없이 통과 처리하지 않는다.

## 2026-12-21 22:44 KST: RED→GREEN 적용 (CONTENT-01)

- 파일: `AGENTS.md`, `PLAN.md`, `PROGRESS.md`, `report-annual-outcome-gate.js`, `report-annual-outcome-gate-tests.js`. 디자인·캐릭터·결제는 변경하지 않았다.
- RED: 기존 앱에서 `node report-annual-outcome-gate-tests.js`가 종료값 1. 돈 장에 들어간 승진 보장을 정상 보고서 검증기가 놓친다. 별도 QA가 이전 후보에서도 다른 주제에 섞인 승진·소득 보장이 통과하는 것을 재현했다.
- 원인: 2027년 도메인 장의 검사가 해당 도메인만 대상으로 삼았다. GREEN: 2027년 적용 범위를 먼저 확인한 뒤 결과 분야와 무관하게 확정 예측을 검사한다. 카드·본문의 잘못된 단정은 차단하고 정상적인 조건 확인과 예측 한계 문장은 유지한다. 표적 시험과 편집 검증은 종료값 0.
- 수정 후 연속 실패 0회, 롤백 0회. 실패를 먼저 보이기 위한 RED는 롤백 조건에 포함되지 않는다.
- 다음: 정확한 후보에서 독립 검사와 전체 기술 검사를 완료한 후 CONTENT-02의 실제 원고·개인차 검수와 모바일 브라우저 확인을 이어간다. 실제 최신 원고·모바일·유료화는 HOLD.
- 종료: 코드 후보 `cb6d722`와 동일 트리를 [GitHub `ae56bc6`](https://github.com/chunsang00-gif/first-app/commit/ae56bc64c2b8cb7a3dea81a823c03dbbfda44939)에 발행했다. 깨끗한 동일 SHA에서 전체 자동·HTTP 검사 PASS. 독립 검수는 후보에서 단정 12개 차단·정상 대조 17개 통과. Chromium 및 최신 앱 생성 원고는 HOLD. 다음 회차는 23:00 전후부터 30분 간격, 이 기록과 PLAN에서 재개한다.

## 2026-12-21 23:00 KST: 첫 정기 회차 자동 재개 (CONTENT-01B)

- 추가 사용자 메시지나 즉시 실행 요청 없이 23:00 KST 예약 회차가 시작됐다. 기존 PROGRESS와 PLAN에서 재개했고, 직전 개발 작업과 중복하지 않았다. 기존 GitHub 후보 `ae56bc6`의 원격 Actions 실행은 여전히 확인되지 않았다.
- 수정 파일: `report-annual-outcome-gate.js`, `report-annual-outcome-gate-tests.js`, `PLAN.md`, `PROGRESS.md`. 사용자 화면·결제·운영은 바꾸지 않았다.
- RED: `node report-annual-outcome-gate-tests.js`가 종료값 1. 가상 예시 표시와 두 금액이 모두 있는 조건문도 정상 보고서 검증기가 실제 2027년 소득 단정으로 분류했다.
- GREEN: 예시로 표시된 독립 문장에 한해 두 금액의 단위와 배수 계산이 정확할 때만 예외로 처리한다. 연도나 고객에 대한 단정, 틀린 배수, 같은 문장이나 다음 문장에 붙는 추가 보장은 차단한다. 연간·편집 표적 검사 통과. 수정 후 실패 0회, 롤백 0회.
- 다음: 이 후보의 전체 및 독립 검사를 확인한다. 이후에는 같은 검증 규칙을 반복 수정하기보다 원문·화면 검수에 필요한 실제 증거를 우선한다.
- 회차 종료: 후보 `1a4a421`에서 전체 npm·HTTP 검사 PASS, 모바일 미실행. 별도 독립 검수에서 올바른 예시 2건 통과 및 틀린 비율·개인 예측·위장 단정 등 7건 차단. 같은 트리를 [GitHub `44e0be2`](https://github.com/chunsang00-gif/first-app/commit/44e0be2c8a0e8ac4a79ab1a79b7236013f18ced8)에 반영했다. 다음 회차는 콘텐츠 판단을 우선해 적금·업무 두 사례가 정상 유료 경로에서 약속하는 장의 범위와 실제 출력으로 아직 검증해야 할 항목을 대조한다. 계산 검사나 편집 시안을 최신 실물 원고로 오인하지 않으며, 같은 브라우저 설치 실패를 반복하지 않는다.

## 2026-12-21 23:30 KST: 구매 전 안내와 실제 질문 대조 (CONTENT-01C)

- 23:30 정기 회차에서 재개했다. 구매 전 범위를 일반 생성기 첫 요청(공급자 직전 차단)과 대조했다. 적금·대출 사례와 업무 압박 사례 모두 사주 기본·MBTI·돈·일·관계·2027년 기본 6장 후보였다. 후보 항목 상한은 각각 17개·18개이며, 각각 무료 기본과 겹치는 1개를 포함한다. 생성된 결과의 장수나 판매 약속이 아니다.
- 두 사례에서 총평까지 실제 두 선택이 각각 다뤄지는지, 2027년 근거와 표현이 다른지, 장 사이 조언을 되풀이하지 않는지 최신 생성 원문을 읽어야 한다. 2027년 세부 3장은 이 두 사례의 독립 근거가 승인되지 않아 후보가 아니다. 이 결과로는 고정 12장·35항목을 충족했다고 볼 수 없다.
- 최초 반례: 업무 질문에는 일정 조정과 업무 요청 거절이라는 두 선택이 있고 실제 첫 장 요청도 이를 인식한다. 구매 전 안내는 별도 선택·종합 장을 뺀 이유를 “선택을 적지 않았다”로 잘못 설명한다. 실제 장 선택·판매 제한은 유지한 채 설명을 고친다.
- 새 GitHub Actions 실행 기록은 확인하지 못했고, Chromium 설치는 반복하지 않았다. 유료 호출·결제·배포 없음.
- RED: `node report-product-coverage-tests.js` 종료값 1로 기존 안내 오류를 재현했다. GREEN: 첫 장이 사용하는 동일 질문 분류와 두 선택 파서를 사용해 업무 압박 질문의 제외 이유를 분리했다. 두 선택이 입력됐다고만 명시하며 별도 장이나 최신 본문을 약속하지 않는다. 기존과 동일한 6장 후보·판매 제한, 승인 없는 모델 호출 0회. 수정 후 검증 실패 0회, 롤백 0회.
- 수정 파일: `PLAN.md`, `PROGRESS.md`, `report-chapter-selection.js`, `report-product-coverage.js`, `report-product-coverage-tests.js`. 독립 검수와 전체 검사 후 작업 브랜치에 반영한다.
- 종료: 독립 복사본의 `14d190a`에서 양쪽 선택 순서, 금전, 질문 없음, 지원 범위 밖 대조가 통과했다. 전체 자동·HTTP 검사도 PASS, 실제 모바일은 HOLD. 동일 Git 트리를 [GitHub `8d8f8d1`](https://github.com/chunsang00-gif/first-app/commit/8d8f8d12dd92bd7e6edce016f63565255e28c4f0)에 발행했다. 최신 원고 전문 미검증으로 판매 보류.
- 다음 단일 검증: 출생일시와 두 선택을 고정한 채 MBTI 유형만 달리한 대조 입력으로, 같은 달력 근거를 유지하고 MBTI 부분만 바뀌는지 실제 공급자 요청에서 오프라인 확인한다. 실제 모델 호출은 하지 않는다. 대표 사례에서 확인된 6장 범위는 완료 조건인 12장·35항목 합격으로 집계하지 않는다.

## 2026-12-22 00:00 KST: MBTI 개인화·미입력 비교 장 대조 (CONTENT-02A)

- 정기 회차에서 직전 기록을 이어받았다. 동일 출생과 질문에서 유형만 바꾸면 계산된 위치와 정상 생성기의 첫 사주 요청은 그대로였고, MBTI 장에 별도로 전달하는 자기 입력 선호만 바뀌었다. 유형을 모를 때는 실제 MBTI 근거가 없는데도 구매 전에 비교 장과 “두 풀이가 다르게 설명할 수 있는 조건”을 표시했다.
- 변경 범위: 적응형 구매 전 안내·결제 전 적합성 확인·현재 유료 생성기에서 미입력/‘모름’인 경우 비교 장 자체를 제외하고 이유를 안내한다. 남던 한 항목은 기본 장과 출생월 근거가 겹치며 새로운 비교를 입증하지 못했다. 유효 유형, 과거 방식, 12장·35개 정의, 기존 디자인과 캐릭터는 유지한다.
- 다음 단일 작업: 최신 생성 원문 검수의 첫 관문에 쓸 합성 금전 사례 1건의 ‘무료 풀이 대비 첫 유료 장’ 검수 준비를 한다. 공급자 직전의 현재 입력 범위·예상 요청 수·근거 및 통과 기준을 확인하고, 실제 호출·재호출은 승인 없이는 실행하지 않는다. 모바일 및 최신 실물 원문은 별도 보류다.
- RED: `node report-product-coverage-tests.js` 종료 1, “must not advertise MBTI comparison when no type was entered” 반례 재현. GREEN: 구매 범위·장 선택·정상 생성기 첫 요청·결제 전 적합성의 네 표적 검사 통과. 파일: `PLAN.md`, `PROGRESS.md`, `report-chapter-selection.js`, `report-launch-two-cases-preflight-tests.js`, `report-paid-core-precharge-value.js`, `report-product-coverage-tests.js`, `report-product-coverage.js`, `report-server-contract.js`.
- 별도 QA: 동일 차트 ISFP/INTJ/모름/미입력 × 현재·기존 생성 경로 8건을 공급자 호출 직전까지 확인. 현재 미입력은 6장 중 비교 장만 빠지고, 유효 유형과 기존 경로는 6장 유지. 전체 정의는 12장·35항목 그대로이며 실물 합격이 아니다. 수정 후 표적 실패 0회·롤백 0회. 실제 API·결제·배포 없음.
- 종료: 깨끗한 검사 후보 `6fb1a27`에서 전체 자동 검사와 앱 HTTP 스모크 PASS. 별도 복사본 동일 SHA에서 독립 대조 8/8 PASS. 동일 Git 트리를 [GitHub `17a5a80`](https://github.com/chunsang00-gif/first-app/commit/17a5a80c99f9d84cc961bfcb7c4635767a45f87e)에 반영하고 작업 브랜치에서 원격 SHA를 확인했다. 실제 모바일 브라우저·최신 원고 미검증으로 출시 HOLD. 비용·결제·배포 없음.

## 2026-12-22 00:30 KST: 최신 금전 첫 장의 무료 대비 검증 (CONTENT-02B)

- 파일: `qa-current-money-first-chapter-comparison.js`, `PLAN.md`, `PROGRESS.md`. 제품 코드·디자인·캐릭터는 수정하지 않았다. 과거 금전 요청은 1982년 다른 입력의 해시이므로 이 1994년 사례에는 사용할 수 없다. 별도 축약 요청도 재사용하지 않는다.
- 실제 유료 첫 장 생성 경로에서 서버 요청을 전송 직전 차단해 합성 사례 한 건의 요청 한 개를 확인했다. 시험용 모델명 기준 본문 21,135바이트, 응답 상한 18,000토큰, 실제 청구 한도나 모델 이용 보장은 아니다. 현재 비용 및 모델 확인 전 호출하지 않는다.
- 무료측은 동일 명식의 서버 계산 예문 3건·분야 예문 2건과 비교했다. 출생월, 출생시간 겉글자와 또 다른 시간 안쪽 관계는 이미 무료측 예문에 있다. 새로운 후보는 특정 겉·안 관계를 정확한 방향과 조건으로 설명하는 부분이다. 관계 설명 누락은 실패했고 방향이 맞는 대조는 통과했다. **실제 첫 요청은 사주 전용이며 적금·대출 질문은 전송하지 않는다.** 두 선택에 서로 다른 확인 기준이 있는지는 이후 질문 담당 장과 총평의 별도 검수 항목이다. 수익이나 정답 단정은 불합격이다.
- 다음 단일 작업: 앱의 고객 무료 결과 화면에 표시되는 해석을 동일한 입력으로 확인하여 위 후보가 이미 무료에서 제공되는지 대조한다. 확보한 사전검사는 최신 유료 실물과 모바일 확인을 대체하지 않는다. 유료 요청·재요청·실제 결제·배포 0회. 수정 후 실패/롤백 0회.
- 종료: 후보 `6601633` 표적·전체 자동·HTTP 검사 PASS. 독립 검수는 동일 후보에서 실제 서버 차단 요청과 계산용 검수 요청 일치, 기존 시험용 설정 4종 거절을 확인. 동일 트리 [GitHub `6fd4a6c`](https://github.com/chunsang00-gif/first-app/commit/6fd4a6cc97a26f51d88efdd2dfb24bf908b47681) 원격 반영 확인. 실제 방출·최신 원고·모바일 브라우저 합격 아님.

## 2026-12-22 01:00 KST: 무료 결과 표시와 실제 구매 상태 대조 (CONTENT-02C)

- 전 회차와 같은 합성 금전 입력에서 무료 위저드가 보여 주는 것은 유료 제공 여부·6장과 작성 후보 최대 17항목이다. 앱 화면 코드와 무료 계산/범위 응답을 대조했으며 사용자 화면에 무료 서버 검수 예문이나 첫 유료 후보의 특정 겉·안 관계 풀이는 나오지 않았다. 실제 브라우저 렌더·모바일 치수 및 실제 유료 원고 검수는 아니다.
- 회귀 반례: 판매 불가인 같은 결과 화면이 한쪽에서는 “결제할 수 없습니다”라고 하고 다른 쪽에서는 “풀이 본문은 결제를 확인한 뒤 제공합니다”라고 한다. 초안 전용 화면이어서 현재 본문·결제를 제공하지 않는 이유만 직접 안내한다. 가격·결제 활성화와 디자인은 바꾸지 않는다.
- 다음 단일 작업: 실제 경로에서 질문을 소유하는 후속 장에 두 선택이 전달되는지 무과금으로 확인한다. 납부·저축의 각 확인 조건이 들어가야 할 장과 총평을 구분한다. 단순 템플릿이나 자동 검사를 실물 합격으로 모으지 않는다.
- RED: `node report-free-return-navigation-tests.js`에서 결제 뒤 본문 제공을 암시하면 안 된다는 검사가 종료 1. GREEN: 위저드의 필수 도시 서울을 입력하는 화면 사례와 도시를 생략한 서버 검수 사례의 계산 결과가 동일하다. 실제 무료 계산·범위 요청 외 외부 요청 없음. 관련 테스트와 앱 HTTP 점검 통과; 문제 수정 뒤 같은 회귀 실패 0회·롤백 0회. 파일: `PLAN.md`, `PROGRESS.md`, `live-report-ui.js`, `report-free-return-navigation-tests.js`, `report-timing-tests.js`, `smoke-test.js`.
- 종료: 후보 `5a3d9c4` 전체 자동·앱 HTTP PASS. 독립 복사본 동일 SHA에서 무료 위저드·시간표시·오래된 구매 화면 차단 PASS, 결제 구현 무변경 확인. 동일 트리 [GitHub `21af166`](https://github.com/chunsang00-gif/first-app/commit/21af166af568e3c2aa915495a62ccc3657b9f3c2) 작업 브랜치 반영 확인. 최신 유료 원고와 모바일 실측은 HOLD이며 API·결제·배포 0회.

## 2026-12-22 01:30 KST: 돈 장과 총평의 질문 근거 연결 (CONTENT-02D)

- 같은 합성 금전 사례에서 모델 없는 검수로 첫 사주 장과 MBTI 장의 모의 응답을 실제 검증기로 통과한 뒤, 후속 요청 형식을 전송 직전 확인했다. 적금 유지·대출 상환 질문은 돈 장의 보유·지출 항목에만 들어가며 직업 장이나 첫 사주 장의 근거로 전달되지 않는다. 해당 돈 항목은 원고에서 빠질 수 있다.
- 불합격 반례: 몸통에 양쪽 조건이 담긴 돈 항목이 없어도, 기존 총평 코드가 첫 사주 장의 두 출처만 보고 원고에 없던 금전 선택 기준을 삽입했다. 이 때문에 몸통이 답하지 않은 질문을 최종 결과가 답한 것처럼 보인다. 제약 없이 추정하지 말고 제공한 본문의 범위를 유지하도록 검증한다.
- RED: `node report-paid-final-choice-application-tests.js` 종료 1, “natal-only citations must not manufacture missing money choices at synthesis”. GREEN: 실제 돈 장이나 질문을 다루는 기존 첫 장에서 두 선택에 대한 조건을 확인한 경우에만 총평의 해당 보정을 허용한다. 돈 항목 생략·무관 문장에서는 보정 금지, 양쪽 조건이 있는 경우와 기존 근거 있는 대조는 통과. 압박·다른 직업 질문은 이번 변경 대상 아님. 파일: `PLAN.md`, `PROGRESS.md`, `report-paid-final-choice-application.js`, `report-paid-final-choice-application-tests.js`. 수정 후 실패·롤백 0회.
- 다음 단일 작업: 실제 첫 원고 1건 대비에 필요한 현재 환경·지원 모델·비용 확인을 준비한다. 오래된 모델 별칭이나 과거 견적·승인값을 쓰지 않는다. 최신 유료 원고 및 모바일 실측은 계속 HOLD. 월·시 계산이나 금전 답변을 보장하지 않으며, 실제 유료 요청·결제·배포 없음.
- 종료: 후보 `28e3d54` 독립 4개 대조와 전체 자동·앱 HTTP 검사 PASS. 동일 트리 [GitHub `769a7b5`](https://github.com/chunsang00-gif/first-app/commit/769a7b5cba2e7e91816d6a387846e0cea2606bf3) 원격 반영 확인. 실제 모델 원고, 판매 가능성, 모바일 실측은 계속 HOLD.

## 2026-12-22 02:00 KST: 첫 실제 원고 1회 검증 준비 (CONTENT-02E)

- 합성 금전 사례의 첫 사주 장만 검증한다. 현재 서버 요청의 GPT-6 Luna, 응답 상한 18,000 토큰, 빈 도구 목록이 아닌 도구 미설정, 저장 요청 없음, 엄격 JSON, 전송 직전 포착 1건을 오프라인으로 고정했다. 본문 21,135바이트, 요청 해시 `445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039` 동일, 실제 전송 0회.
- [공식 GPT-6 Luna 모델 및 요금](https://developers.openai.com/api/docs/models/gpt-6-luna): 표준 입력 $0.10·출력 $0.50/100만 토큰. 응답 상한의 출력 요금은 $0.009; 전체 비용은 입력을 바이트 기반으로 넉넉히 가정하면 약 $0.011(검토용, 실제 토큰 수·청구액·절대 예산 한도 아님). 프로젝트 계정의 모델 접근과 과금 경로는 미검증.
- 최신 후보와 요청 해시에 묶인 별도 승인 전에는 호출·재시도·후속 장 생성·결제·배포 모두 0회. 과거 승인 기록·자동 실행 파일은 다른 입력/브랜치이고 사용 불가. 지금 파일은 오프라인에서만 실행되며 실제 실행 경로는 연결하지 않았다. 출력이 생겨도 최신 무료 결과 대비 추가 근거·쉬운 문장·계산 방향·단정 여부만 먼저 검수한다. 12장·35항목/실제 모바일/판매 합격이 아니다.
- 다음: 11:00 KST 종합에 이 범위와 비용을 한 번 안내한다. 유료 1회 승인과 격리된 실행 경로 확인 후에만 재개한다. 별도 모바일 브라우저를 쓸 수 있게 되어도 비용 없는 검수를 재개할 수 있다. 파일: `qa-current-money-first-chapter-comparison.js`, `PROGRESS.md`. 수정 후 실패·롤백 0회.

## 2026-12-22: 사용자 요청 — 다음 회차 개발 우선순위 조정

- 쎄오님이 별도 대화에서 개발 우선순위 개선 제안을 토리에게 전달하도록 요청했다. 기존 RED→GREEN, 독립 QA, 작은 커밋과 회차 인수인계 규칙은 유지한다. 다만 유료 상품의 핵심은 실제 보고서의 품질이므로 반복적인 코드 검사·보조 검증보다 실물 원고의 품질 입증을 최우선 경로로 삼는다.
- 다음 회차에 최신 실제 생성 원고 검증에 필요한 승인 범위, 모델 접근과 비용, 입력 사례, 검수 기준을 먼저 확인한다. 별도 승인 후에만 실제 유료 첫 장 1회 생성 → 독립 콘텐츠 검수 → 구체적 결함 수정 → 승인된 범위 내 재생성 및 전후 비교 순으로 진행한다. 승인 전에는 무과금 검수와 모바일 검증 등 독립적으로 진행 가능한 실질 작업만 수행한다. 승인 없이 모델 호출·재호출·실제 결제·운영 배포는 금지한다.
- 실제 원고 검수는 사주 계산 근거·MBTI 개인화·쉬운 한국어·모순/중복·구체적 행동 조언·근거 없는 단정 금지·2027년 항목·무료 대비 유료 가치와 최종 12챕터/35항목의 실물 제공을 기준으로 삼는다. 첫 장 합격이나 자동 테스트 통과를 전체 상품 합격으로 간주하지 않는다. 디자인과 캐릭터 유지, 모바일 전달/재열람 등 출시 차단 조건도 유지한다.
- 이 기록을 다음 인수인계 시 읽고 PLAN.md에 반영한다. 기존 승인 제한 및 30분 예약을 변경하라는 요청은 아니다. 실제 원고 품질을 입증하지 못한 상태에서 출시를 선언하지 말고, 불필요한 반복 검사 및 동일 차단 재시도 대신 핵심 차단 요인을 해소한다.

## 2026-12-22: 사용자 명시 승인 — 첫 유료 사주 장 시험 생성 1회

- 쎄오님이 별도 음성 대화에서 범위 및 예상 비용(약 $0.011, 20원 미만 예상이며 확정 청구액·절대 한도 아님)을 안내받은 뒤 **“1회 승인해줘”**라고 명시했다. 승인 대상은 02:00 KST CONTENT-02E의 코드 후보 `4956eb82946ce0d9a4d0af077d1311e0be5adb32` 기준 합성 금전 사례의 첫 사주 장 1회, GPT-6 Luna, 출력 상한 18,000 토큰, 요청 해시 `445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039`이다. 이후 문서 전용 커밋은 별개이며 실제 실행 코드·요청이 동일한지 확인한다.
- 모델 접근, 최신 요금, 과금 경로 및 격리된 실행 경로를 확인하고 정확히 같은 요청임을 검증한 경우에만 최대 1회 전송할 수 있다. 요청 또는 모델이 달라지거나 비용 전제가 달라지면 실행 전 보류한다. 시스템에서 별도 승인 절차를 요구하면 반드시 그 절차를 따른다. 실행 전에 중복 소비 방지 및 승인 사용 여부를 확인하고, 요청 전송 시 이 승인은 소진된 것으로 기록한다. 타임아웃·실패 시에도 자동 재시도 금지.
- 후속 장 생성, 추가 API 호출, 실제 고객 결제, 운영 서버 배포는 승인하지 않았다. 생성 원고가 확보되면 독립 검수하고 결과·실제 비용 확인 가능 여부·다음 조치를 보고한다. 본 기록 작성 시점에는 API 호출을 수행하거나 완료하지 않았다.

## 2026-12-22: 사용자 긴급 재개 지시

- 쎄오님은 위 단일 API 승인을 반영하여 지금 즉시 개발을 재개하고 출시 준비에 박차를 가하라고 요청했다. 오전 11시 종합 보고까지 실행을 미루지 말고, 다음에 작업을 인수하는 즉시 승인 범위·미사용 여부·격리 실행 경로를 확인하여 실물 원고 첫 장의 생성/독립 검수를 최우선 수행한다. 시스템 자체 승인 또는 모델 접근 등 실제 차단 조건은 우회하지 않는다.
- 불필요한 반복 점검 대신 실제 발견된 품질 결함을 수정하고 검증 결과를 남긴다. 1회 승인 초과 호출, 자동 재시도, 실제 결제, 운영 배포는 금지하며 기존 작업과 중복 실행하지 않는다. 차단되면 무과금으로 가능한 출시 차단 요소를 해결하고 정확한 차단 원인만 보고한다.
- 이 지시는 작업 브랜치에 기록된 인수인계이며 예약 실행 자체를 시작했다는 증거가 아니다.

## 2026-12-22 11:20 KST: 직접 승인 확인 및 작업 재개

- 음성 대화 원본에서 사용자 1회 생성 승인과 즉시 개발 재개 지시를 확인했다. 30분 예약을 다시 활성화했다. 아직 유료 API 전송 0회; 실제 단일 호출의 안전한 실행 경로를 준비하고 있다. 기존 문서 커밋 3건은 보존했다.
- 02:00 검사의 로컬 후보 cd3ce61은 독립·전체 자동·HTTP 통과, GitHub 검사 대상 4956eb8. 모바일 브라우저 설치 제약과 실제 원고 미검증은 따로 유지한다.
- GitHub 실제 run 50914365647은 Chromium 설치 및 러너 자체 검사는 통과했으나 이후 러너 결과 FAIL. 어느 하위 검사인지 로그에 표시하지 못하는 문제가 있어 실패를 엄격히 유지하며 체크 ID·종료값·고정 실패 단계만 출력하도록 무료 QA를 개선했다. 민감값·원문 로그를 출력하지 않는다. 실제 원고 생성 승인/실행과 독립된 무과금 작업이다.
- 12:20 KST: 원격 반영 호출에서 GitHub의 별도 시스템 승인이 표시되어 멈췄다. 승인된 실제 원고 1회는 아직 소비하지 않았다. 무료 CI 진단 수정은 로컬 e69ecc5까지 저장; 원격 d6ed238 기준 유지. 새 격리 실행 가드·워크플로는 로컬에서만 모의 검증 중이며 승인 마커와 원격 소비 태그는 생성하지 않았다. GitHub 승인을 포함한 다음 실질 작업 조건을 Activity와 재개 예약에 반영했다.

## 2026-12-22 12:30 KST: 단일 검수의 권한 분리 독립 확인

- 직전 GitHub 시스템 승인 응답 및 원격 d6ed238 이후 변경 없음. 유료 1회 승인 자체는 확인했고 아직 소비하지 않았다.
- RED: 1회 검수 워크플로에서 사전 확인과 영속 소비 기록, 모델 요청 작업이 구분되지 않는 회귀 검사가 실패했다. GREEN: 별도 로컬 작업 트리의 `318e2c28dc6d0e68438b4e7fbc50cb3fb243d27b`에서 세 역할·최소 권한·같은 실행 결과 묶음·원격 소비 참조 대조·재실행 금지 및 새 합성 출력 RSA/AES 암호화 모의 검증을 독립 통과했다. 수정: `qa-first-natal-approved-actions.js`, `qa-first-natal-approved-once-guard.js`, `qa-first-natal-approved-once-guard-tests.js`, `.github/workflows/saju-first-natal-approved-once.yml`, `QA_FIRST_NATAL_ONCE_PROPOSAL.md` (별도 로컬 커밋, 원격 반영 아님). 실패 후 롤백 0회.
- 실제 운영 조건: GitHub 별도 시스템 승인, 검토된 설치 SHA 설정·영속 소비 참조의 삭제 방지·격리 키/모델 접근 확인 전에는 작업을 시작하지 않는다. 새 마커/키/태그 없음, 실제 모델 호출·결제·배포 0회, 실물/모바일 출시 HOLD. 30분 예약은 승인·환경 변화만 확인하고 같은 차단이면 준비 검사 반복하지 않는다.

## 2026-12-22 14:30 KST: 실제 Chromium 검수 실패 원인 분리

- 14:26 GitHub 반영 성공: 원격 43c097937bf87b5bedad442b86a6aebfcc268680, 기존 로컬 8589caf와 같은 트리. run 50981029097, job 157388915330 실제 실행 완료. offline-suite / app-http-smoke PASS, app-chromium-emulation FAIL(final-check); 브라우저 설치와 실행, 앞선 화면·입력·경계 안내·확인·무료 결과 검사를 통과했지만 최종 검사는 실패했다.
- UI-MOBILE-CONFIG-01 RED: 기존 라우팅 판정을 동일하게 분리한 시험에서 실제 앱의 정상적인 GET /api/checkout/config 요청이 blocked로 판정됨을 재현했다. GREEN: 정확한 localhost GET 경로만 실제 키 없는 서버의 읽기 전용 config에 허용; 외부 API, 잘못된 method/query/path, 결제·보고서 생성은 차단. 18개 경계 대조 통과. 로컬 real HTTP /api/checkout/config 200 {enabled:false,productMode:'adaptive-v1'} 확인, outbound fetch 금지 상태. 실제 모바일 harness는 config 응답 명시 대기·1회 read·결제 화면 없음·안내 문구·실패 분류의 숫자만 출력하도록 강화했다.
- 수정: qa-ui-mobile-route-policy.js, qa-ui-mobile-route-policy-tests.js, qa-ui-mobile-actual.js, .github/workflows/team-offline-quality.yml 및 PROGRESS.md. 실제 Chromium 바이너리가 이 로컬 환경에 없어 새 소스의 화면 시험은 아직 실행하지 못했으며 원격 CI 재검증 필요. 실패 후 롤백 0회. 이 회차 유료 API 0, 결제 0, 운영 배포 0.
- 다음: 이 회차 수정의 GitHub 반영 및 실제 CI 재검증. 별도 콘텐츠 검수에서 확인한 QA11/QA12의 MBTI 미포함과 입력별 audit 판정 불일치(정상 금전 사례 실제 5/11, 감사 6/12)를 다음 변경 단위의 RED/GREEN으로 분리. 최신 유료 1회 실물 원고 실행은 별도의 안전 요건 충족 후만 진행, 전체 출시 HOLD.

## 2026-12-22 15:00 KST: 실제 제공 범위와 비용 검수 일치

- UI 재검증: 원격 940e52436b58ba0bf806905823c6b1cfbb937f17 / 로컬 57d28ede 동일 트리, GitHub Actions run 50982363634 job 157393231162 SUCCESS. offline-suite, app-http-smoke, app-chromium-emulation 모두 PASS. 실제 Chromium 모바일 320/390px 무료 입력→경계 오류→확인→결과 및 결제 비활성 확인. iPhone 실기기나 유료 수령/재열람의 합격은 아님.
- CONTENT-AUDIT-MBTI-01 RED: QA12 기존 검수 6장 vs 실제 구매 전 5장(모름/미입력) 실패; 실제 오프라인 비용 계획의 MBTI 비교 장 포함 true vs false 실패. GREEN: 두 감사의 선택기와 오프라인 비용 계획, QA15 실제 범위 비교에 동일 MBTI 입력을 전달. 표적 QA11/QA12/비용계획/QA15 전체 PASS; 전체 npm test exit 0. 독립 대조에서 금전(ISFP 6/17, 모름·미입력 각각 5/11) 및 업무(ENTJ 6/18, 모름·미입력 각각 5/12) 6건의 장 ID/순서/제외 사유/적격 항목 일치. 비용계획 알려진 유형 6회, 모름·미입력 각각 5회 예측, 실제 전송 0회; 실제 생성 항목 0, 판매 미승인.
- 변경: report-qa11-premium-scope-audit.js, report-qa12-chapter-topic-evidence-matrix.js, report-qa12-chapter-topic-evidence-matrix-tests.js, report-adaptive-v1-offline-cost-plan.js, report-adaptive-v1-offline-cost-plan-tests.js, report-qa15-cross-chart-real-scope-tests.js, PROGRESS.md. 정확히 승인된 첫 장 21,135 UTF-8 바이트, SHA256 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 보존 확인. 롤백 0회; 실제 유료/결제/배포 0회.
- 독립 계산 진단: KASI 2027 입춘 표(https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027) 2/4 10:46 KST, 공식 월력요항 자료(https://www.kasa.go.kr/bbs/BBSMSTR_000000000018/B000000003234Li6nD2.do). 서울은 10:45 丙午/辛丑, 10:46 불확실 차단, 10:47 丁未/壬寅 일치. 근본 문제는 실제 사용자 국내 도시 문자열: 2026-02-04 04:30 서울·안성 乙巳/己丑, 05:02 차단이나 평택·경기도 안성은 丙午/庚寅으로 너무 일찍 변경 및 05:02 오판. 다음 작업은 국내 출생지 입력 정규화의 명시적 지원 범위 및 경계 회귀를 RED→GREEN으로 검증; 기존 승인 요청과 해외/미확인 시간대 보존. 카탈로그 정의 35 중 정책상 최대 32도 별도 실물 검수 대기, 장별 ARCHITECT 개수와 실제 outline ID 대조 예정.
- 유료 1회 계정 접근은 GitHub 연결 계정 저장소 admin 확인됨; 브라우저는 settings 접근 시 로그아웃 404/Sign in. 검토된 실행 설정 SHA·원장 참조 보호·키 존재를 검증하기 전 실제 API 호출 금지. 새 카드 반복 없이 가능한 무상 개발 계속.

## 2026-12-22 15:30 KST: 국내 출생도시 절기 계산 바로잡기

- 이전 원격 481f335dec942ccaf8d4e45f9870e8a6b84afb27 (로컬 a3e25df) GitHub Actions run 50987789993 job 157410826756 SUCCESS: 전체 자동·HTTP·Chromium 모두 PASS.
- CALENDAR-KR-ALIAS-01 RED: 평택 2026-02-04 04:30의 실제 production.calculate 연주 丙午 vs KST 기준 乙巳; 기존 05:02 경계도 잘못 통과. GREEN: calendar-provider-node.js에서 경기/경기도 수원·안성·평택(시), 접두 붙여쓰기/띄어쓰기만 고정 지원. 잘못된 도명·임의 문자열·해외·미입력·1989 이전의 기존 미확인 처리 유지. 2026 KASI 05:02 및 2027 KASI 자료 10:46 경계(2027 생년월일은 현재 미래이므로 계산기 합성 테스트만), 양·음력, 출생시간 모름, 생일/시주 유지 및 14개 지역 표기 테스트 통과. 실제 /api/calculate 200/422와 한국어 경계 안내 VM 검수 통과. 독립 QA 285개 검사 PASS. 전체 npm test·HTTP smoke exit 0, 승인 원고 SHA 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 그대로, provider/merchant 0.
- 수정: calendar-provider-node.js, report-solar-term-timing-tests.js, report-ui-calendar-validation-tests.js, PROGRESS.md. 롤백 0회. 실제 모바일은 새 커밋 GitHub CI 확인 전 보류; 디자인/캐릭터 변경 없음.
- 다음 우선: 독립 설계가 실제 report-checkout-offer.js normalized()의 출생지 누락을 재현했다. 2026-02-04 04:30 서울/평택의 실제 7장·18항목 vs 잘못된 결제 제안 7장·17항목, 05:02 차단된 명식에서 잘못된 결제 제안 생성. 기존 no-city와 Tokyo digest 유지, 실제 검증된 시간대만 canonical marker에 연결, 경계 차단, alias 동등성, 기존 전달 완료 주문 재열람 및 잘못 결제된 기존 범위 재생성 방지 검증. 실제 결제 없이 확인. 이후 국내 일반 도시/국가 선택의 명시적인 시간대 경로와 역사/해외 미지원 한계 개선.
- 첫 장 1회 승인 그대로 유지. 15:17 GitHub 웹 계정 비밀번호 로그인이 미지원이라고 표시되어 사용자에게 별도 올바른 로그인 방식의 보안 연결 화면을 전달했다. 추가 API 승인 요청이 아니며 미응답에서 동일 카드/인증 재요청 금지. 실제 요청 0회, 운영 배포 0, 실물 12×35 미검증 HOLD.

## 2026-12-22 17:00 KST: 결제 전 제공 범위의 국내 절기 일치 (CHECKOUT-KR-CLOCK-01)

- 정기 회차 시작 17:01, 이전 작업 GitHub 원격 f7182eebf2d8186ddb40713c627d6d79cd39f637 CI run 50991636205/job 157423348775 SUCCESS(Chromium 설치 및 offline-quality 단계 포함). 별도 1회 유료 원고 실행 브랜치 ce3206047와 동일, 승인 마커 미등록/실제 호출 0; 동일 카드 재발송 안 함.
- RED: report-product-coverage-tests.js(17≠18)와 report-checkout-http-tests.js(17≠19) 실제 실패. 원인은 출생지를 제거한 checkout canonical 입력이 다른 절기 기준을 사용한 것. GREEN: 검증된 Asia/Seoul 계산에 한해서만 canonical에 '대한민국' 시간대 표식 추가(원본 도시 저장 금지); 불확실 경계는 거절. 2026 평택/서울 7장18항목과 모의 HTTP 1989 성인 합성 사례 19항목 일치, 이전 17항목 오판 방지. 해외/시간대 미확인 legacy 전체 digest 및 1994 승인 실제 첫 요청 SHA 445e2c83… 보존.
- 표적 제품 범위·실제 HTTP 모의 결제·소유자 테스트 PASS. 옛 17항목 주문을 새 19항목 계산으로 재생성 시 409, 기존 paid 상태/범위 보존, 모델·결제 확인 추가 0(모의). 독립 read-only QA 108 사례 PASS(양/음력·별칭·해외·1988 이전·경계/미상); 기존 원고·운영 데이터 열람 없이 검증. 수정 파일 report-checkout-offer.js, report-product-coverage-tests.js, report-checkout-http-tests.js, PROGRESS.md. 롤백 0. 실제 유료 호출/실제 결제/운영 배포 0. 최신 첫 원고·전체 판매는 HOLD.
- 다음: 먼저 현재 단일 생성 승인 마커와 CI 상태 및 원격 개발 브랜치 확인. 다른 국내 도시에서 명시적인 국가/시간대 선택으로 정확한 계산·무료/유료 범위 바인딩 유지, 기존 디자인 보존. 알려지지 않은 해외/역사 시간대는 근거 없이 확정하지 않는다. 동일 원고 승인 카드 반복 발송 금지.
- 회차 종료 검증: 전체 npm test 및 npm run smoke 종료 0, 실제 HTTP 68개 계산/모의 보고서 흐름 포함. 로컬 이전 후보 86d22391460c0f1a79ce33b202d4ddafd68b25fc와 원격 이전 f7182ee 동일 트리에서 위 변경 4개 파일만 다음 후보로 커밋. 원격 발행 후 정밀 SHA 및 CI는 다음 인수 시 대조.

## 2026-12-22 17:30 KST: 국내 출생 국가 명시 선택 (CALENDAR-KR-COUNTRY-01)

- 30분 예약 재개. 이전 GitHub a4217cb901f656d386162e7435c89a175af59fe6 실제 CI run 51006506556 SUCCESS. 승인된 첫 원고 격리 브랜치 ce3206047 동일, 활성 마커 아직 없음, 실제 API 0회; 재발송하지 않음.
- RED: 명시 대한민국+청주 2026 입춘 04:30 기존 丙午≠乙巳, 무료 기성 계산 재사용 키에서 국가 변경 누락, 실제 화면 국가 입력 부재 각각 실패. GREEN: 대한민국 사용자 직접 선택은 변환된 양력 1989년 이후 검증된 KST 절기 적용, 천안 등의 도시 별칭에 의존하지 않음. 해외 명시·1989년 이전 명시·잘못된 국가 값은 차단, 해당 입력에 직접 fortune 호출도 미확정. 기존 미선택 API 및 기존 UI 선택 옵션은 그대로 두되 정확성 한계 안내. 역사/해외 시간대 자체는 아직 미검증이며 정확하다고 주장하지 않음.
- 국가 입력은 index.html 및 live-report-ui.js 양쪽 submit, 서버 input-validation과 facts receipt, 무료 유효성 키, checkout 동일 canonical 시계까지 연결. 국가 미입력 키 및 승인 원고 SHA 445e2c83… 보존. 실제 HTTP /api/calculate·/api/report-coverage 200/422, 모의 wizard/selector 데이터·경계, 제공 범위와 결제 제안 비교 테스트 PASS; 브라우저 harness 천안/대한민국 및 해외 미확정 오류를 새로 검증하도록 변경했으나 실제 원격 Chromium 실행 전에는 미검증. 캐릭터·스타일 변경 없음.
- 첫 전체 검사에서 기존 한국 표준시 안내 문자열 제거로 한 항목 실패: 기존 문장을 유지하며 새 한계 안내 추가, 재검증. 이 회차 롤백 0회. 다음: 실제 생성 승인 마커 상태 및 해당 후보 CI 확인. 명시 국가 미선택·역사 출생의 한계를 해결하기 위한 한국 표준시·DST 근거 검토 및 1982 성인 사례의 정확한 시계 적용, 절기·기존 legacy 계약과 1994 승인 원고 범위를 대조. 유료 생성·결제·운영 배포 미실행.
- 다음 회차 독립 설계 근거: [1961 표준시 법률](https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=54666), [1987 일광절약시간 대통령령](https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=23990&viewCls=lsRvsDocInfoR), [IANA Asia/Seoul](https://data.iana.org/time-zones/tzdb/asia)와 독립 zdump 대조. 1962–1986 및 1989+는 UTC+9, 1987/88 DST 및 1961 전환·이전은 별도 보류. 1982 합성 사례 1/15 14:20 고정 명식은 유지하지만 절기 시각 +1h; 2/4 12:44/12:45/12:46 경계 RED/GREEN 예정(라이브러리 계산값 기준, KASI 당시 정확한 분은 추가 확인). UI 미선택 기존 방식은 아직 미확인 도시 오차 가능, 역사 지원 확대 후 실제 신규 UI 명시 국가 필수화 여부 검증.
- 최종 GREEN: 전체 npm test 재실행 exit 0, HTTP smoke exit 0, 독립 54개 명시국가·양/음력·city/checkout·receipt 대조 및 표적 UI/제품 검사 PASS. 변경: calendar-provider-node.js, input-validation.js, index.html, live-report-ui.js, report-facts-node.js, free-calculation-state.js 및 테스트 5개(qa-ui-mobile-actual.js 포함), PROGRESS.md. 이전 로컬 06b7230/원격 a4217cb 동일 트리 기준 다음 후보로 커밋, 실패 후 롤백 0. 실제 최신 생성·iPhone 실기기·판매는 HOLD.

## 2026-12-22 18:00 KST: 과거 한국 표준시 명식 범위 확대 (CALENDAR-KR-HISTORY-01)

- 18:00 자동 회차 실제 재개. 이전 원격 56302f713ffe35aeb2d825a73391c184c857007f CI 51011691524 성공(천안 명시 KR·해외 거절 새 실제 Chromium). 첫 원고 isolated ce3206047 동일, 활성 마커 없음/실제 호출 0회. 17:52 독립 준비로 신규 키 synthetic receipt 복호화·변조 거절 PASS, 실제 ZIP 전달은 미검증.
- RED: 1982-02-04 12:44 명시 KR 기존 blocked; 국가 미선택 UI 기존 통과. GREEN: [1961년 표준시 법률](https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=54666), [1987 DST 대통령령](https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=23990&viewCls=lsRvsDocInfoR), [IANA](https://data.iana.org/time-zones/tzdb/asia) 대조 근거로 명시 KR의 변환 양력 연도 1962~1986 및 1989+ KST 적용. 1982 12:44 辛酉/辛丑, 12:45 차단, 12:46 壬戌/壬寅(기존 library 절기 분 기준, 당시 KASI 분 직접 확인 아님). 일·시주 유지, 음력 연결 및 1961 음력 말→1962 양력, 1987/88 DST·1961까지 명시 거절. 기존 no-marker API 및 해시 유지, 신규 UI 국가 선택 필수·한계 안내, 역사 checkout에만 KR canonical 추가하여 재계산 일치.
- 독립 설계가 1962-01-15 01:20 대운에서 동일 연·월주라도 원시 시각 vs 보정 시각 첫 대운 시작연도 1965→1964 반례 발견. RED 기존 fortune complete, GREEN 새 역사 KR은 대운 미검증으로 제한/activeDecade=null, 일반 계산·무료 범위는 정상. 현대 KST 대운 startYear/시간 기준도 별도 권위 검증이 필요하며 추가 연운 해석에 쓰기 전 확인. 과거 음력 변환은 같은 library 대조만; 외부 공식 달력 검증 아님. 1994 승인 21,135B SHA 445e2c83… 그대로.
- 다음 콘텐츠 독립 QA: 64 실제 합성 차트 192개 비활성 action의 근거 없음 및 128 day-pair 대조, 35 정의/32 구조 상한 확인. 2027 금전·직업 장 상호배제 및 관계 직접/부수 이미 소유된 근거와 중복. 독립 1990-05-07 08:20 output family decade+natal 및 1994-09-05 08:20 annual/day 육합 vs active-decade/day 충 후보는 별도 진단만 가능하며 고객용 action 아님. 대운 기준 정확성과 기존 장 소유권 확인, positive/negative/no-source 검수 후에만 실질 편집 평가. 세 topic 비활성 유지 및 12×35 HOLD; 실물 원고 승인되지 않음.
- 종료 GREEN: 표적 계산/제품/실제 모의 checkout HTTP/무료 navigation/서버 HTTP PASS, 독립 역사 27건 + no-marker 계산·fortune 구조 동등 63건; 전체 npm test·HTTP smoke exit0. 변경 calendar-provider-node.js, report-checkout-offer.js, index.html, qa-ui-mobile-actual.js, report-free-return-navigation-tests.js, report-solar-term-timing-tests.js, report-ui-calendar-validation-tests.js, PROGRESS.md. 롤백 0. 이전 로컬 014a363 및 원격 56302f7 동일 트리 기준 작은 커밋, 원격 정확 SHA 대조 예정. 실제 결제/유료 호출/운영 배포 0. 신규 필수 국가 실제 브라우저는 원격 CI 확인 대기.

## 2026-12-22 18:30 KST: 검증되지 않은 대운의 2027년 유료 근거 차단 (CALENDAR-KR-DECADE-01)

- 18:30 실제 예약 회차. 이전 원격 00a5d49b7b937a69651140ebe7470fee6e387648 CI 51017480923 SUCCESS (국가 필수 입력 신규 Chromium 포함). 격리 first 원고 ce3206047 동일, 마커 없음, actual paid calls 0, 반복 실행/카드 금지.
- 독립 RED: 1990-01-11 12:15 female ISFP 서울 명식 己巳/丁丑/丙子/甲午 같아도 raw getYun은 2027 辛巳 (start-year 1997), 현지 KST sect1 수식 후보 庚辰 (start-year 1998). 1990-04-13 00:15 male raw 甲申 vs 현지 후보 癸未. [lunar-javascript 구현](https://github.com/6tail/lunar-javascript), [작성자 명리 역법 문서](https://6tail.cn/calendar/lunar.bazi.html) 참고; 현지 방식 독립 검증이 끝난 것이 아니므로 올바른 대운이라고 성급히 지정하지 않는다. 단순 birth -1h 계산으로도 반례가 남음.
- RED 기존 fortune.complete/activeDecade 노출, GREEN 검증된 KST 절기에서 대운 시작·현재 decade만 안전 보류(기존 역사/정확 경계/시간 미상 상태 보존), 명식·2027 연간 계산은 유지. 독립 12개 현지 명식 대조, actual guide career.change state-limits 및 activeDecade 참조 없음. no-city 기존 legacy 정책과 승인 원고 정확 SHA 445e2c83 유지. UI 장기 운 흐름 검증 중 명시. 이전 2개 legacy unit test는 KST 완성값 기대하여 실패: 원래 legacy 무표기 테스트 그대로 검증하고 KST HOLD 검증 추가.
- RED 이전 서울 1990-01-11 old 19항목 주문은 같은 19개라 digest 167fe91… 유지, 정책 바뀌어도 결제에 안 드러남; GREEN 현대 KST 실제 바뀐 근거 정책을 서버 canonical fingerprint에 묶음. 실제 모의 HTTP 결제 완료 옛 19항목 주문의 새 생성 409, owner 조회 기존 19항목·verified-paid·jobId null 유지, 모델/결제 추가 0. Old KST checkpoint identity도 레거시와 다르게 계산·역법 파일 해시를 포함해 stale 배치 재사용 0, 무표기 checkpoint signature 공식 유지. 표적 solar/coverage/HTTP/navigation/checkpoint PASS; 실제 유료/결제/배포 0.
- 다음: 기존 KST 정확한 섹트1의 현지 출생/절기 시각·start date·대운 행·연도 경계 방식 독립 설계와 반례 검증 후 실제 계산 복구(보류를 완료로 간주하지 않음). 3개 2027 action은 현재 대운 자체의 정확성이 무너질 수 있으므로 독립 가치 근거까지 먼저 확인; 수량 채우지 않는다. 현재 실제 원고·12×35 판매 HOLD.
- 다음 구현 설계(독립 read-only): author sect1 동일 계산식을 원 local birth + offset 보정 prev/next Jie에 적용, shifted lunar year polarity/month pillar 기반 forward/sequence, original civil birth에 year/month/day 더해 startDate. offset0 검증 3,240 입력에서 v1.7.7 start/date/forward/11 rows 완전 일치. 1990-01-11 F 8y0m 1998-01-11; 1990-04-13 00:15 M 7y8m20d 1998-01-02; 1990-05-07 01:15 M 10y1m 2000-06-07, 1994-09-05 01:15 F 9y3m20d 2003-12-25. 2027 seasonal [2027-02-04 10:46:18, 2028-02-04 16:31:13) pinned ephemeris. 1990-01-11 2028 Jan11 decade transition inside interval → activeDecade null(연도 bin 庚辰 전기간 단정 금지). 정확한 row interval startInclusive/endExclusive, boundary-minute 불확실성 차단, 자정/월말/윤일/경계, offset0 legacy 해시 그대로. 독립 계산 검증이 실제 코드로 이어진 뒤에만 HOLD 해제; 전통 예측의 과학적 검증은 아님.
- 최종 GREEN 전체 npm test 재실행 exit0, HTTP smoke exit0, 독립 KST 12건·표적 HTTP 및 checkpoint 재시험 PASS. 수정 파일 calendar-provider-node.js, index.html, node-tests.js, report-checkout-http-tests.js, report-checkout-offer.js, report-checkpoint-identity.js, report-checkpoint-restart-tests.js, report-solar-term-timing-tests.js, PROGRESS.md. 실패 후 롤백 0; 기존 로컬 03b0a69/원격 00a5d49 동일 트리 기준 커밋. 현재 검증된 명식/연간 근거와 대운 미제공을 구분; 임시 안전장치이므로 대운 정확한 수정의 출시 합격 아님.
- 추가 설계: 현재 facts 및 calculation-integrity 모두 inclusive year-bin 필터, career-decade reader는 연도 범위 표현. KST-only exact dated rows와 full seasonal containment 및 독립 입력 재계산 검증, 계절 내 변경이면 단일 active 없음 및 유료로 날짜 일부 근거 노출 금지. 수용된 행은 근거/독자에게 정확한 기간 표기; 기존 no-city schema·해시 유지. 새 KST source-policy offer fingerprint 및 checkpoint helper 파일 해시도 함께 반영.

## 2026-12-22 19:00 KST: 한국 표준시 대운 계산 복구와 2027년 실제 기간 (CALENDAR-KR-DECADE-02)

- 정기 회차 시작, 이전 개발 원격 ea7d388bc50fa29f6cda73e1f350a0798edaebd5 CI 51023507079 SUCCESS. 원고 isolated ce3206047 그대로 marker 없음; 실물 유료 0회, 재발송/재호출 없음.
- RED helper 미존재 및 실제 역사 KR 대운 source HOLD, GREEN `report-kst-decade.js`에서 현지 civil birth + 맞춘 절기 시각, 동일 pinned sect-1 시간단위 규칙 및 원래 civil 날짜 기준의 정확한 시작/종료 행 구현. 독립 3,240 offset0 start/forward/civil date/11 rows 기존 library 정확 일치. 1962-01-15 01:20 남성은 단순 shifted-frame 2y11m10d가 아니라 독립 원 local 계산 2y11m20d(KST prev 1962-01-06 04:34:56, birth hour bin1 vs prev2, borrow d8/h11, 1965-01-04 01:20 시작). 2027 甲午 2025-01-04~2035-01-04; 실제 facts에서 exact row 복구. 1990/1994 복수 교정 사례·월말/윤일/자정/23시 대조 PASS. 동일 방법의 deterministic 회귀이지 예측 과학적 입증 아님.
- 실제 통합: KST 2027 계절 [2027-02-04 10:46:18, 2028-02-04 16:31:13) pinned 라이브러리, 단일 row가 전체 포함할 때만 source 허용; 1990 Jan11 2028 Jan11 교체, Apr13 2028 Jan2 교체, Apr13 23:15 2027 Sep 교체는 모두 한 대운 단정 금지/rows=[], active=null. 1990 Jan11 대상 2026이면 정상 exact row 庚辰. nominal matching-minute uncertainty 또는 다중 후보 차단. 이전 명식 계산 경계/해외/미상 HOLD 및 무표기 legacy 정책 유지. KST-only source 날짜·selectionPolicy, career 문장 제약 정확 시작/종료 기간, 1962-05-15 stable example 辛亥 2019-11-15 01:20~2029-11-15 01:20 직전. 계산 원본에서 다시 생성하여 위조된 자기일치 날짜 및 active row 반례 거절. KST source-policy 오퍼 및 checkpoint helper·integrity 해시 반영. 이전 no-city request 445e2c83 정확 유지.
- 다음: 실제 전체/Chromium CI 및 해당 기간의 prompt source 안전 검수; 독립 2027 action 세 개 35개 정의/32 상한 그대로, 새로운 의미 없는 복제 금지. 첫 실물 원고 품질은 여전히 별도 HOLD.
- 최종 GREEN: 독립 3,240 offset0+6 corrected(본 설계 1962 fixture 수정 독립 재현), actual 5 facts/coverage/offer 대조와 2026/27 경계 및 4 career eligible 날짜 조건·위조 거절 PASS. 전체 npm test(신규 검사 포함)·HTTP smoke exit0; 표적 source/checkout/checkpoint/무료 화면 검사 PASS; 실제 provider/결제/배포 0. 파일 12개 수정(calendar, pipeline, facts, integrity, checkout, checkpoint, career evidence, index, package, node/solar/UI tests) + 신규 report-kst-decade.js/tests + PROGRESS.md, 롤백 0. 현재 로컬 68f89fb→새 후보, 원격 ea7d388 기준 발행; 원격 SHA/CI 다음 회차 대조. 실제 원고와 새 Chromium 별도 확인.

## 2026-12-22 19:30 KST: 직업 풀이의 정확한 대운 날짜 표현 (CONTENT-KST-CAREER-PERIOD-01)

- 이전 원격 b2bc4c72ed90bcbd7ac7fd27fdb2cc5f01184a51 CI 51029726462 success. 별도 1회 유료 원고 브랜치 ce3206047과 동일, 마커 미등록, 실제 호출 0, 기존 승인 카드 재요청 없음.
- RED: 실제 report-response-decoder.decode 및 verifyEvidenceAgainstFacts 모두 합성 국내 1962-05-15 01:20 남성 사례에서 계산과 다른 2020-01-01~2030-01-01 대운을 허용. 실제 근거는 2019-11-15 01:20부터 2029-11-15 01:20 직전까지, natal.month.hidden.庚/fortune.activeDecade. 날짜 순서/종료 포함·한국어 시각·연도 축약도 초기 검수에서 실패. 같은 작업 검수 2회 불합격 후 해당 개발 변경만 원상복구(롤백 1), 다른 접근으로 전환.
- GREEN: KST career.change의 유료 작성 스키마와 실제 strict decoder에 계산된 정확한 기간 문자열 및 대상 연도 포함 표현만 허용하는 명시 계약 추가. 그 외 숫자 연도/날짜/연도범위는 거절; 날짜 없이 의미를 설명하거나 일반 수량·금액을 가상 예시에 쓰는 것은 허용. 독립 실제 decoder 24건(12개의 기존 반례 차단, 정확한 기간·대상 연도 포함·정인/편인 의미를 구별한 날짜 없는 긍정문 및 금액/수량 정상), KST 3240건 및 QA12 표적 검사 통과. 이것은 범위가 제한된 작성 계약이며 자연어의 모든 날짜·직업 예측을 검증하는 것이 아니다. 붙여 쓴 8자리 날짜, 한글 숫자 연도, 날짜를 부정하는 문장, 모호한 일반론·근거 없는 직장 보장 및 다른 장/제목/총평의 주장은 여전히 독립 검수가 필요하다. 실제 고객용 원고로 판정하지 않음.
- 수정 파일: report-paid-career-decade-reading.js, report-generation-request.js, report-kst-decade-tests.js, PROGRESS.md. 승인된 첫 요청의 SHA256 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 정확히 유지. 이번 회차 결제/운영 배포/실제 유료 API 0회. 12/35 미검증 HOLD.
- 독립 연간 해석 출처 진단(고객용 활성화 아님): 명시 KR 1994-09-05 08:20 남성, annual 午未 육합 vs 현재 丙子(2025-08-25 08:20~2035-08-25 08:20 직전)와 day 午 충, 다른 natal pair 없음. 기존 natal 관계 conflict/coordination 미지원 및 annual 관계 change는 오직 연간 자료 소유. 별도 긴 기간과 한 해의 표를 비교할 후보지만 관계 행동·사건 또는 상쇄·우열을 추정할 근거는 아님. 1990-08-21은 competing 연간/중복 natal year로 음성. 금전 기존 1990-05-07의 natal.hour.stem 甲 식신 반복으로 중복 가능; 더 엄격한 후보 명시 KR 1982-10-17 08:20 남성 壬戌/庚戌/癸酉/丙辰, annual 丁 편재 vs natal.hour.stem 丙 정재, actual 甲寅 2020-01-27 08:20~2030-01-27 08:20 직전 상관 vs sole natal.hour.hidden.乙 식신. 재물/생산 두 질문의 별도 독자 가치 및 기존 장과 중복 검증 필요. 1982-05-07 직업 후보 career.change와 동일 근거 소유, 제외. 세 action 여전히 비활성, 35 정의/32 구조 상한 미검증, 고정 12장35항목 미충족.
- 다음 실제 작업: 1962-05-15의 career.change에서 근거 두 개를 넣어도 단순 일반론과 '다음 해에는 직장이 보장됩니다'가 실제 decoder/quality 모두 통과하는 RED 독립 확인. 다른 날짜 단어를 무한히 나열하지 말고 해당 출생/기간의 학습·지원(정인) vs 낯선 작업 원리 이해(편인), 또는 역할/책임 가족의 두 별개 의미와 구체적인 조건 차이를 실제 독자가 읽는 내용으로 검증하는 개발 단위, 실제 결과·직업 보장 창작 차단 및 양성/음성, 독립 검수. 날짜 period contract만으로 구체적 해석 합격이라 주장하지 않는다. 첫 실제 승인 원고 상태가 바뀌면 그 결과 우선 검수, 다른 유료 호출 없음.
- 최종 canonical 후보에서 별도 전체 npm test exit0, HTTP smoke exit0 (68건 계산 포함), 승인 첫 요청 해시 재확인. 최종 후보의 전체 테스트는 수정 중 실행했던 이전 테스트와 분리해 다시 실행함.

## 2026-12-22 20:00 KST: 출생과 해당 기간의 직업 질문을 실제 독자 문장으로 구별 (CONTENT-KST-CAREER-READING-02)

- 원격 8fcd26adf57c83be10691d2c067cc3b272c1cff6의 실제 CI 51035813354 success. 별도 1회 승인 원고 브랜치 ce3206047과 동일, 마커 미등록, 실제 호출 0, 기존 승인 카드 재요청 없음.
- RED: 독립 검수에서 정확한 두 개의 계산 출처를 제시해도 빈 일반론, 두 역할의 방향 뒤집기, 직장·승진 보장 및 확인하지 않은 과거 직장 평가를 실제 strict decoder에서 모두 허용. report-kst-decade-tests.js에 회귀를 먼저 추가해 EXPECTED_RED_EXIT=1(Missing expected exception)을 확인.
- GREEN: 해당 KST career.change 주제만 대상으로 두 원래 출처·해당 10년 주기의 실제 기간·출생 위치를 바탕으로 쉬운 한국어의 서버 소유 비교 원고를 작성하고 네 방향(정인↔편인, 정관↔편관)마다 서로 다른 조건부 장면을 명시했다. 기존 workstyle의 작업 절차·결과 검수 장면을 반복하지 않고, 정해진 역할 vs 예외 요구의 책임 / 설명·학습 지원 vs 낯선 자료를 이해하는 문제를 구별. 실제 행동·강도·직업 사건은 단정하지 않는다. 출생·기간 역할을 바꿔 끼우거나 다른 문장·직장 보장·근거 없는 과거 사실을 붙이는 것은 작성 스키마의 exact label/text/basis interpretation/limit 및 실제 decoder의 엄격한 대조에서 차단. 출처 두 개만 허용(순서 무관), 선택 항목 null은 유지. 미래 시작할 수 있는 기간을 지금의 대운으로 오인시키지 않도록 '해당 10년 주기'로 표기. 이 원고는 계산 출처에 연결된 서버 작성 내용이며 실제 유료 LLM 생성물도, 독자 편집 합격도 아니다.
- 독립 편집 설계 및 QA: 명시 KR 천안 01:20 남성 합성 사례 1962-01-21 편관→정관(2027-01-10~2037-01-10), 05-07 정관→편관(2022-07-07~2032-07-07), 05-15 정인→편인(2019-11-15~2029-11-15), 07-15 편인→정인(2020-08-25~2030-08-25); 모든 시각 01:20, 종료 직전까지. 실제 strict decoder 4×25=100개 양성/음성 기대 결과 일치, 4건 decoded career-only verifyEvidenceAgainstFacts errors=[] warnings=[]; 잘못된 출처/순서 뒤집기/일반론/보장/과거 사실/항목 제목·근거 내용 변경 차단. 장 전체 title/keyJudgment 보장 삽입 8건은 여전히 통과하는 별도 문제로 HOLD. 신규 regression 4개 방향·null·정확 스키마 및 3240 KST 검사 통과. 독립 원고 편집 판정·나머지 전체 장·실제 고객 LLM 출력은 미합격 상태.
- 수정: report-paid-career-decade-reading.js, report-generation-request.js, report-kst-decade-tests.js, PROGRESS.md. 승인된 첫 실제 요청 정확한 SHA256 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 그대로. 실제 유료 호출·결제·배포 0; 롤백 0(의도한 RED는 제외). 35 정의/32 구조 상한/실물 12×35 미충족, 기존 annual action 3개 비활성.
- 다음 우선: exact first marker/CI 확인 후 새 독립 QA 반례를 바탕으로 직업 장의 전체 제목 및 핵심 판단에서 '직장/승진 보장'이 통과하는 실물 디코더/판매 검수 경로를 작은 단위로 수정. 제목·핵심 판단을 정해진 근거와 실제 포함된 항목과 일치시키고, 진정한 한계 문장을 차단하지 않을 것. 단순 금칙어 확대 금지, 같은 단계 반복을 최소화하고 이후 1994-09-05 KR annual 관계의 독립 시간층 비교 후보 및 1982-10-17 KR 금전 출처를 실제 계산/분리된 소비자 질문/중복 검수로 진단. 실제 원고가 먼저 도착하면 최우선으로 편집 검수. 새 유료 호출은 별도 승인 필요, 첫 기존 1회 실행 카드 반복 금지.
- 최종 코드 전체 npm test exit0 및 HTTP smoke exit0(68 계산 사례, 모의 보고서 수령/검수) 완료; 운영·실제 모델 호출 없음.

## 2026-12-22 20:30 KST: 직업 장 제목과 핵심 판단을 실제 필수 풀이와 일치 (CONTENT-KST-CAREER-HEADER-03)

- 원격 bcabdb15e6d410cb955086056332d89f4bdc57a3의 CI 51041212346 success. 별도 1회 원고 실행 브랜치 ce3206047과 동일, 마커 없음/실제 호출 0, 기존 승인 카드 재요청 없음.
- RED: 실제 strict decoder 및 verifyEvidenceAgainstFacts에서 직업 장의 title='직장이 보장됩니다.', keyJudgment='내년에 승진합니다.'가 해당 10년 주기의 선택 본문 포함/생략 모두 통과. 실제 테스트에 추가해 RED_EXIT=1(Missing expected exception) 확인.
- GREEN: 검증된 KST 기간 정책의 직업 장에서는 실제 필수 workstyle 근거의 두 출처별 검토 질문을 핵심 판단으로 사용한다. 다른 anchor 및 구체 조건 없음에는 출생에 따른 전통 해석의 범위라는 중립 제목·판단. 선택 문단의 제공 여부나 입사·승진을 약속하지 않으며 주기 전환으로 정확한 대운이 없는 경우에도 허위 요약 없음. 작성 스키마와 actual strict decoder에서 canonical title/keyJudgment 일치 요구, 다른 장 및 비 KST legacy 응답은 그대로. 직업 본문 원래 검수 내용 변경 없음.
- 독립 검수 4개 명식×선택 항목 포함/생략×7=56건, 정상 8/변조 48 거절, 정상 actual decoder의 헤더와 workstyle 정상화 문장이 원래와 일치하고 verifyEvidenceAgainstFacts errors=[] warnings=[]. 별도 1990-01-11 12:15 여성 명시 KR 및 legacy 서울(대운 전환) 2×7=14건, 1962-03-15 14:20 neutral fallback 실제 decoder 및 오류 없는 근거, 비 KST legacy schema와 mixed chapter 범위 확인. 전체 고객용 원고 편집 합격이 아님. 별도 실제 합성 디코더에서 finalJudgment.headline='직장이 보장됩니다.'와 cover.headline='직장에 반드시 취업합니다.'는 사실 검수까지 통과함, 본문/강점/주의점 등의 별도 결론 검수 필요. 향후 같은 항목의 작은 금칙어 추가 반복 금지.
- 수정 파일 report-paid-career-decade-reading.js, report-generation-request.js, report-kst-decade-tests.js, PROGRESS.md. 승인된 첫 요청 SHA256 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 21,135 bytes 정확히 유지, 모델/실제 결제/배포 0, 롤백 0. 12/35 및 실제 전체 보고서 평가 HOLD.
- 독립 연간 관계 진단 업데이트(미활성): 1994-09-05 08:20 KR male의 대운 子가 natal 월 申·시 辰과 삼합표도 형성함(일지와 직접 충만 있다고 해서 다른 관계 없는 사례라고 주장하면 안 됨). 더 엄격한 실제 신규 양성은 1994-09-05 20:20 서울 KR male ISFP 甲戌/壬申/甲午/甲戌, 丁未 연간 午未 육합 하나(경합 없음) vs 丙子 2025-06-25 20:20:00부터 2035-06-25 20:20:00 직전까지, 실제 decade branch relation day 午子 충 하나·groups=[]·같은 natal 子 없음. 14:20 competing + decade hour 未子 해, 08:20 decade 삼합, 1990-08-21 competing/반복 natal year, 1990-05-07 no pair 모두 엄격 음성. 독립 설계상 새로운 해석은 기존 annual.change와 동일 연간 쌍을 재사용하므로 먼저 같은 장의 change 안에서 긴 기간과 연간의 차이를 설명하는 방안만 검토, 별도 action 활성화/개수 부풀리기 금지. 안전 진단 helper는 원본 계산입력으로 facts.build(...,2027) 재계산·깊은 대조 및 유일 full-season row, branch-relations.annual(chart,d.pillar) 실제 pair/groups, annual context 경쟁 관계 검사. 반대 쌍은 우열·상쇄·실제 만남/이별/행동을 의미하지 않는다.
- 다음 회차 최우선: 승인된 first marker/실제 artifact 및 CI 확인. 독립 검수에서 확인한 cover/final headline 과장을 실제 완료 장의 범위/전달된 근거와 일치시키는 좁은 합성 단계 계약 검토(임의 근거 없는 승진 보장 대신 구체적이되 실제 의미를 넘어서지 않는 헤더, 선택 장 유무/고객 질문 전달 사실 확인, 음·양성 actual decoder, 최초 요청 해시). 이후 관계 시간층 diagnostic helper의 독립 source 및 의미·중복 검증, 실제 유료 원고가 도착하면 최우선 검수. 첫 유료 호출 외 추가 승인 없음.
- 최종 전체 npm test exit0 및 HTTP smoke exit0(68 계산 사례, 모의 수령·검수) 확인. 실제 API 0.

## 2026-12-22 21:00 KST: 실제 제공된 장과 선택에 기반한 표지·총평 제목 (CONTENT-KST-SYNTHESIS-HEADLINE-04)

- 원격 ed9aeec2080d42d056c80c778071637b43efd5f3 실제 CI 51047217141 success. 별도 1회 승인 원고 실행 브랜치 ce3206047 동일, marker 없음, 실제 유료 호출 0, 기존 승인 카드 반복 없음.
- RED: 실제 합성 response decoder와 verifyEvidenceAgainstFacts 모두 cover.headline='직장에 반드시 취업합니다.', finalJudgment.headline='직장이 보장됩니다.' 통과; 기존 KST 회귀 파일에 실제 decoder 반례 추가 후 RED_EXIT=1(Missing expected exception) 확인.
- GREEN: report-kst-synthesis-headlines.js의 KST verified calendar policy 합성 전용 contract. 실제 완료 MBTI 장에 비어 있지 않은 본문 + 정상 유형이 있을 때만 '사주와 MBTI를 함께 살펴본 풀이', 없으면 출생 정보 기준 제목. 사용자의 두 선택 질문은 원본 meta와 정확히 일치하고 기존 domain.locateDelivered의 related/coreAnswer 실제 문단, 질문별 두 조건·대안 parser 및 기존 two-choice value 검수에서 확인된 경우에만 도메인별 중립적인 선택 제목; 누락·한쪽 조건·의미 없는 문단·단순 선택 장 존재만으로는 제목에 약속하지 않는다. 기존 장 제목을 복사하지 않고 입력 원문도 제목에 넣지 않는다. 실제 작성 schema exact와 strict decoder에서 강제. 합성 본문·마지막 문장·장단점·루틴·표지 카드의 기존 내용을 이 helper가 변경하지 않으며, non-KST legacy와 first natal 요청 보존. 표지 카드 ID의 기존 실제 제공 장 enum 유지.
- 독립 QA: 실제 이전 career decoder에서 질문의 두 대안이 설명된 사례, 동일 문단의 관련 선택 삭제/한쪽만, 질문 없음, meta mismatch 등을 합성 decoder에서 30 permutations 기대 결과 일치. 실제 이전 MBTI/직업/2027 장 3개를 각각 정상 decoder로 읽은 뒤 실제 schema (MBTI 있음/없음 × 선택 답 있음/없음)와 양성·음성 제목 검증. 정상 합성 커버/총평 전체 및 prior/raw 입력 byte/deep equivalent, verifyEvidenceAgainstFacts errors=[] warnings=[]. 가상 데이터와 모의 공급자 응답이며 실제 유료 모델 원고 편집 합격이 아님.
- 수정: report-kst-synthesis-headlines.js, report-generation-request.js, report-response-decoder.js, report-kst-decade-tests.js, PROGRESS.md. 기존 승인 첫 요청 SHA256 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 21,135 bytes 유지; 실제 유료/결제/배포 0; 롤백 0(의도한 RED 제외). 기존 12/35 및 실제 전체 보고서 HOLD.
- 독립 신규 실제 buyer-answer 차단 문제(다음 최우선): 1982-01-15 14:20 남성 ISFP, 명시 KR 천안 또는 no-country, 질문 '업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.' actual hour.stem 己 겁재, hour.hidden.乙 정관. core temperament의 실제 출처 refs 두 개가 있지만 해당 문단은 '태어난 시간의 겉글자와 안쪽 글자가 각자 맡은 책임의 조건을 살피는 전통적인 관계를 보여 줍니다. 실제 업무 경험이나 앞으로의 성과를 확인한 것이 아닙니다.' 으로 질문 자체를 다루지 않음; career.workstyle 무관. locateDelivered=null임에도 report-paid-final-choice-application.composeWorkAndLearningSummary pressure branch가 headline '기한을 늘려서 해결되는 일인가', 두 임의 선택 본문/마지막 문장, 장단점 및 루틴 빈값으로 바꾸어 새 합성 제목 계약을 뒤에서 무력화. 금전 분기는 이미 delivered gate가 있으나 pressure 분기 누락. 중요한 positive complication: exact pressure question은 career+stress 혼합이라 chosenDomain=null, 실제 core/career/stress 문단이 마감·거절 각각을 올바르게 답하더라도 locateDelivered=null. 단순 locator gate로 수정하지 말고 exact-hour pressure-core 좁은 검증(실제 temperament의 정확 역할 refs + 시간 출처 + 두 독립 조건, alternatives parse/two-choice-value inspect) 경로를 일관되게 구성하거나 확실한 route 전에는 안전 보정을 보류. 무관/한쪽/질문 mismatch에 기존 합성 전체 untouched, 실제 답한 정상 양성/음성 및 actual decoder/quality/full tests. 최초 해시 유지. 원문이 먼저 도착하면 우선 검수.
- 이후 substantive 2027 관계 긴 기간 vs 연도 diagnostic (별도 paid action 아직 비활성): 1994-09-05 20:20 서울 KR 남성 ISFP 甲戌/壬申/甲午/甲戌에서 annual 午未 육합 하나 & full season 丙子 2025-06-25 20:20:00~2035-06-25 20:20:00 직전, decade day 午子 충 하나, 모두 groups=[]/natal pairs 없음; 2027 시즌 2027-02-04 10:46:18~2028-02-04 16:31:13 직전. 08:20 대운 申子辰 group, 14:20 annual competing and hour 未子 해, 1990-08-21 competing, 1990-05-07 no-pair, 1964-10-24 08:20 actual duplicate natal 辰 in decade 庚辰, 1974-01-05 08:20 decade 己未 same annual branch 모두 음성. Diagnostic helper에서 원본 facts.build(packet.calculationInput,2027) chart, targetYear, calculationPolicy, fortune 전체, natalBranchRelations / targetYearBranchRelations / targetYearBranchContext deep equality (실제 재계산 3 사례 독립 PASS, recursion 없음). Exact KST only, unique full-season contains season (half-open row exact), require annual context day directPairs[0] 육합 午未, primaryEvidence 1, no competing/other day, no group in all three ledgers and no natal day pair, branchRelations.annual(chart,active.pillar) exactly 1 day 충 午子, no repeated natal branch or same annual/decade branch. No event prediction/priority/transformation, proof diagnostic only; prefer existing change에 두 시간층 해석을 통합 후 실제 독자 가치 검수, action 추가로 35개를 부풀리지 않는다.
- 최종 전체 npm test exit0 및 HTTP smoke exit0(68 계산 사례, 모의 보고서 전달·검수) 및 최초 exact hash 재확인. 실제 유료 모델 호출 0.

## 2026-12-22 21:30 KST: 고객 질문에 없던 총평을 채워 넣는 오류 수정 (CONTENT-BUYER-CHOICE-PRESERVATION-05)

- 원격 141a10a3a1ee8639cdf73ca38ed24ad75347bcd1 실제 CI 51052803883 success. 별도 승인된 1회 원고 실행 브랜치 ce3206047 동일, marker 미등록, 실제 호출 0, 기존 카드 반복 요청 없음.
- RED: 실제 계산 1982-01-15 14:20 남성 ISFP, 명시 KR 및 non-KST legacy, 정확한 시간 겁재/정관 두 출처와 무관한 일반론 또는 한쪽 선택만 있는 실제 총평 보정 경로에서 headline/body/closing이 새로운 답으로 덮어씌워지고 strengths/watchouts/routines가 사라지는 문제. 실제 postprocessor 테스트에서 원래 summary object 불일치 RED_EXIT=1. 1990-02-15 08:20 남성 ISFP의 기존 일 유지/새 기술 학습 분기 역시 출처만 있고 body 없어도 보정되는 별도 동일 원인을 독립 재현(기존 테스트가 이 잘못된 행동을 요구했음).
- GREEN: pressure와 work-learning 두 hardcoded 총평 덮어쓰기 삭제; 기존 명시적으로 delivered gate 있는 money 경로는 이 변경에서 유지. 원래 생성된 총평 전체(장점·주의점·루틴 포함)를 그대로 보존. exact pressure 질문 제한으로 원래 facts 검증, 실제 hour-extension의 정확한 두 출처 역할, 전달된 유료 temperament의 topic/refs/시간 위치 및 정확한 두 글자 방향·역할 의미와 두 대안 각자의 조건/독립 문장/boilerplate 검사를 모두 통과해야 실제 응답으로 인정. 질문/출처/문단 누락·일반론·한쪽만이면 'paid-final-pressure-delivered-contrast-missing', 두 조건을 본문은 제공했지만 총평이 놓치면 'paid-final-pressure-summary-contrast-missing'. 실제 본문이 답하지 않았다면 report-server-contract에서 합성 API 요청 전에 중지하고, 실제 제공된 두 조건 확인시만 기존 synthesis schema에 두 조건 유지 지시 및 KST 제목을 업무 두 선택으로 표시. 서버 호출의 선후 검사 코드+실행 가능한 실제 source helper/회귀 확인, 실제 provider 요청 0. 혼합 domain 전체를 억지로 career로 지정하지 않음; 정확한 이 질문 외 역순/다른 문구는 기존 제한이 남는다.
- 독립 QA: 실제 계산 KR/legacy × 7(두 조건+정확 출생 시간 방향, generic, one-sided, 잘못된 refs, 누락 refs, 잘못된 meta, core 없음)=14 동일 원본 보존, 정확한 두 조건 양성만 delivered, 나머지 12 명시 차단. 실제 synthesis schema에서 정상만 보존 지시, 정상 prior+one-sided 또는 generic final 차단. study의 무관/missing/one-sided 포함 이전 후처리 패턴 확인 및 실제 질문 양쪽을 제공한 기존 final inspector는 유지. 실제 원고 편집 품질 합격은 아님.
- 수정: report-paid-final-choice-application.js, report-paid-final-choice-application-tests.js, report-generation-request.js, report-kst-synthesis-headlines.js, report-server-contract.js, PROGRESS.md. 최초 승인 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039 해시 유지, 모델/실제 결제/배포 0, 롤백 0.
- 별도 출시 차단: normal paid first core는 natal-only 분리 정책을 사용할 수 있고 혼합 pressure 질문의 chosenDomain=null로 다른 도메인 라우팅도 막힘. 현 실제 제품 preview는 canAttemptGeneration=true, 그러나 본문이 질문에 실제 답하지 않으면 본 변경으로 총평 결제 전 중지. 구매 전 제공 약속/실제 모든 합성 흐름 간 불일치를 독립 진단하고, 유일한 출처를 사용한 구체적 양쪽 선택의 합법적인 body route가 없다면 결제 전 해당 질문의 제한을 명확히 표시/거절. 별도 actual hour 또는 도메인 근거의 정상 사례와 단일/혼합/역순/일반 질문 음성 검사; 기존 1994 first 승인 요청 그대로. precharge 전 고객용 실제 두 선택을 확인할 수 없는 상황을 숨기지 않는다. 이후 2027 관계 시간층 diagnostic helper(20:20 clean vs 08:20 group, 14:20 competing, repeated natal/annual branch, forged calculation rows; 직전 회차 상세) 및 금전 독립 근거. 세 action 비활성, 실제 12/35 및 유료 원고 편집 평가 HOLD. 다음 회차 first marker와 원격 CI부터.
- 최종 전체 npm test exit0 및 HTTP smoke exit0, 최초 해시 exact. 독립 normal flow 진단: actual groups saju_core/mbti/money+career/relationship/year_2027, decision/integrated와 stress 제외, mixed router null, 모든 body topic buyerCurrentQuestion 없음. separateReaderQuestionFromCore=true 때문에 compact drops question 및 restoreEvidence natal-only deterministic paragraph replaces any free-form pressure response. 따라서 현 normal path exact pressure core가 실제 답을 제공할 수 없음에도 precharge eligible/canAttemptGeneration=true. 다음은 구매 전 차단 및 이미 결제되었지만 미바인딩 생성 경로 보호(자동 환불/결제 없음, 기존 전달/재열람 보존). 실제 root path 검증 후 정직한 UI 안내, 1994 exact hash 유지.

## 2026-12-22 22:00 KST: 제공할 수 없는 구매자 질문을 주문 이전에 차단 (PAYMENT-PRECHARGE-PRESSURE-NO-ROUTE-06)

- 원격 5c0a86d62695052d84d642e339c463a7a1251ed8 실제 CI 51058873044 success. 별도 첫 1회 승인 원고 실행 브랜치 ce3206047 동일, marker 미등록, 실제 호출 0, 기존 승인 카드 반복 요청 없음.
- RED: 실제 1982-01-15 14:20 남성 ISFP, KR/legacy 및 업무 압박 때문에 마감 일정 조정 vs 요청 거절 정순·역순, normal first transport 실제 호출 직전에서 buyer question 제거, no single-domain route 및 decision/integration 미포함인데 precharge eligible=true, checkout reserve 성공, verified-paid direct route가 bind까지 진입. 새 회귀 테스트 실제 RED_EXIT=1(expected false actual true). 독립 실제 localhost HTTP 모의 ledger/외부 fetch 차단으로 4건 재현. 유료 모델 호출 없음.
- GREEN: normal isolated natal-only first + otherwise eligible independently sourced hour pressure + 두 선택 parse 가능 + 혼합 domain null + decision/integration 실제 선택 안 됐을 때만 buyer-pressure-comparison-route-unavailable. 입력 자체가 불명확하다고 하지 않고 현재 유료 답변 경로 미검증임을 한국어로 안내; 무료 명식과 구조적 범위/offer digest는 보존. public preview는 canAttemptGeneration=false, 주문 시작은 422, 실제 자유 입력 wizard VM에서 기존 무료 결과/뒤로가기 유지하면서 이 경로의 checkout mount를 건너뜀. 이미 결제되었으나 미바인딩된 이전 주문은 소유자와 원래 offer 일치 확인 후 새 작업 바인딩 이전 422, 결제 상태/권리 그대로; 기존 bound/reopen 및 잘못된 scope/owner 경로 손대지 않음. 실제 paid generator에 enforceBuyerRoute를 전달해 동일 예외일 때 provider callback 전 차단; 일부러 historical 오프라인 차단 없는 요청 캡처는 진짜 유료 제공 가능 증거가 아니라 no-call 진단으로 명시.
- 독립 실제 HTTP: 4개 KR/legacy 정순·역순 신규 checkout 422, reserve=0, free 200, 기존 verified-paid unbound 422 verifyOffer 1/no bind/provider, owner status verified-paid; bound 409 기존 ID 전달/owner reopen 200 모의 저장 결과/wrong owner403. OLD 112d526 vs 최신 offer 전체 객체 4건 바이트 동일. 실제 generator paidWholeNatalContext/enforceBuyerRoute 4개 blocked callback=0. 신규 code/mock 결제는 테스트에서만 사용, 실제 청구/취소/환불 없음. Independent control 10건(4 거절 + KR/legacy 각각 정상 money 1994, skill 1982-01-15 10:20, single pressure) 무료/기존 후보 유지. 실제 UI VM 정상. exact first hash 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039/21,135 bytes 유지.
- 수정: report-paid-core-precharge-value.js, report-product-coverage.js, server.js, report-server-contract.js, live-report-ui.js 및 report-paid-core-precharge-reader-feasibility-tests.js, report-checkout-http-tests.js, report-free-return-navigation-tests.js, report-launch-two-cases-preflight-tests.js, PROGRESS.md. 이 변경은 정확한 기존 오류의 결제/추가 유료 생성 차단이지 질문 답변의 구현 완료가 아님. 12/35 및 고객 실물 원고 HOLD.
- 다음 실제 작업: 미지원 상태를 영구화하지 않도록 source-qualified pressure core 실제 답변 경로 설계·키 없는 정상 wire/body/합성 검증. Normal first CORE separateReaderQuestionFromCore=true 및 compact transport가 실제 질문 탈락시키고 restoreEvidence natal paragraph로 대체한다. 정확한 pressure hour pair/두 선택에 한해 shared narrow predicate로 core.strength는 출생 기본, core.temperament의 검증된 별도 선택 실제 답변만 허용할 수 있는지 설계. 사용자 승인된 1994 first SHA는 완전히 동결; 다른 혼합 질문에 같은 route 억지 적용 금지; 기존 차단은 전체 offline 성공과 독립 내용 검증 전 해제하지 않는다. 독립 source-owned 경계 및 원고 실제 전달 계약, 선택별 두 조건, 현재 title/summary gate까지 검증. 이후 2027 관계 20:20 exact 독립 시간층 diagnostic, 35 정의/32 구조 상한 부풀리지 않음. 실제 first marker 및 CI 다음 회차 최우선 확인.
- 최종 전체 npm test exit0·HTTP smoke exit0·최초 SHA exact. 독립 다음 설계: exact pressure 乙→己 control-on-day, source refs natal.hour.stem 및 natal.hour.hidden.乙의 별도 조건문 후보가 direction/choice meaning/two-choice value/hour-reader application 모두 PASS. separateReaderQuestionFromCore=false만 바꾸면 기존 natal monthMeaning까지 소실되므로 별도 proof-backed 좁은 flag/분기 설계로 strength 유지, pressure temperament buyer question/두 대안만 노출. actual normal strict wire/decoder/후속 합성까지 검증하고 편집 확인 전 구매 차단 유지.

## 2026-12-22 22:30 KST: 업무 압박 두 선택의 실제 원고 경로 (CONTENT-OFFLINE-PRESSURE-ANSWER-07)

- 원격 2e283671354694543e8be7a2a27eb5e2542e1758의 CI 51064923471 success, 별도 승인 원고 브랜치 ce3206047 동일/no marker, 실제 유료 API 0회.
- 독립 RED: 1982-01-15 14:20 남성 ISFP KR/legacy 동일 원고 요청을 실제 normal generator에서 callback으로 처음 포착. 별도 검수용 flag 이전에는 compact wire readerQuestion undefined, normal strict decoder에서 실제 두 선택 또는 일반/한쪽 답변을 모두 출생시간 전통 설명으로 덮어씀. RED exit1. 두 번째 실제 RED: 서로 다른 선택 이름 뒤에 동일한 납기 확인 조건을 쓴 뒤 마지막 주의문을 붙이면 기존 두 선택 검수가 통과. 문장별 실제 조건을 따로 검증하도록 preview-only 수정.
- GREEN: 새로운 report-qa-pressure-buyer-route.js는 NODE_ENV=test 및 non-Render, isolate saju_core, 원래 분리 정책, 정확한 정순 질문, 원래 계산과 실제 차단 사유(독립 hour/무료와 차별/혼합 domain no route), 정확한 겉 己→역할 겁재 / 안 乙→정관 및 안쪽→겉쪽 제약 방향을 확인할 때만 QA flag 허용. 다른 접근을 일반 상품에 활성화하지 않음. 실제 compact projector는 기존 monthMeaning, strength 원자료, hourRelation, strict schema를 바꾸지 않고 별도의 검증용 temperament에만 질문을 노출하고 두 조건을 요청. 실제 decoder는 작성된 두 조건의 본문을 보존(사주 기본 달 문단은 동일)하고 잘못된 출처/방향/한쪽/추상적/동일 조건+후속 주의문을 거절. 기존 precharge, 주문·실제 provider 호출은 차단 유지, server.callOpenAI에서 flag는 key 확인 전 무조건 오류. 실제 고객이 보낸 flag로는 동작하지 않음.
- 독립 QA: KR 및 legacy 실제 projected strict schema/decoder 정상 mock 본문과 출생월 문단 byte-equal, verifyEvidenceAgainstFacts clean, 실제 decode된 section inspectPressureContrast delivered=true. 일반·한쪽·반대 방향·잘못된 출처·중복 refs를 거절. 원래 계산/개인 질문/단계/스코프/환경 변조도 거절. 역순 preview 요청 scope reject 및 원래 purchase blocked. 실제 localhost 위조 flag root + input 모두 checkout422/report422, reserve/bind/provider=0. 정확히 승인된 1994 wire SHA 445e2c8308861f80cd60616ba171f068338cd869b31ce3024e8fa8f8262c1039/21,135 bytes 불변. 이 결과 합성 원고 검증이며 현 유료 상품 제공·실물 독자 가치 합격 아님.
- 수정 파일: report-qa-pressure-buyer-route.js, report-qa-pressure-buyer-route-tests.js, report-generation-request.js, report-paid-core-compact-transport.js, server.js, package.json, PROGRESS.md. 롤백 0; 비용 0/운영 배포 및 결제 0. 실물 12장35항목 HOLD.
- 다음 23:00: 독립 annual 관계 actual source 문제 개선. 1994-09-05 20:20 KR 서울 male ISFP, 丁未 annual day 午未 육합, full-season 丙子 2025-06-25 20:20:00~2035-06-25 20:20:00 직전 decade day 午子 충 하나. 현재 year_2027_relationship.change citableFacts는 facts.targetYearBranchContext.annualContext.day 하나뿐이며 기존 reader-substance.inspect는 실제 근거 없이 막연한 조언도 null=통과. 우선 actual strict decoder 관계 문단 직접 출처 의미(연간/day pair 정확 쉬운말, 실제 사건 단정 금지) 보강 RED→GREEN. 추가 시간층 diagnostic pure helper는 독립 1 양성/14 음성 시험: 같은 날짜 08:20 group, 14:20 overlap, 1990-08-21 08:20 competing, 1964-10-24 08:20 natal repeat, 1974-01-05 08:20 annual repeat, 1990-05-07 08:20 no pair, unknown time/legacy; forged active null/duplicate/period/season/annual pair/chart 거절. recompute packet from calculationInput and exact chart/targetYear/fortune/calculationPolicy and annual/natal ledger equality, single complete season-contained period, day annual unique exact pair, no natal day pair, annual/decade/natal groups empty, decade branch not repeated in natal/annual, one day 충 pair. Optional integration must belong to existing change and add exact fortune.activeDecade ref, change reader writing goal only with proof, actual decoder both-ref and exact period/direction prose. No separate action/count increase; 35 defined/32 structural upper bound not verified 12/35. First marker & remote CI next check.

- 최종 전체 npm test exit0, HTTP smoke exit0(68 synthetic calculation cases 포함). 실제 provider·merchant API 0회.
