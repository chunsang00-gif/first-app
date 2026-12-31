# 2026-12-31 고객이 결제한 보고서의 품질 실패·재조회 검수

## 재현한 문제
실제 HTTP 처리 코드를 합성된 결제 완료 주문에 연결하여 검사했다(실제 결제 및 외부 API 호출 없음). 품질 불합격 보고서는 원문과 내부 검수 자료까지 고객에게 422로 전달되었다. 고객이 기존 보고서를 다시 조회하는 도중 다른 주문으로 전환하면, 이전 응답의 완료 보고서가 새 주문의 상태와 캐시를 덮어쓰는 문제도 독립 QA가 재현했다.

## 수정 및 검증
- 고객에게는 보고서를 아직 제공할 수 없고 기존 주문을 유지한다는 안내만 제공한다. 추가 결제나 새 보고서 생성 대신 기존 보고서 조회만 가능하다. 수정·환불은 가능 여부 확인 사항이며 보장하지 않는다.
- 검수용으로 명시된 로컬 환경의 기존 보고서 원문/검수 자료 저장 기능은 유지한다.
- 주문이나 접근 토큰이 조회 도중 바뀌면 이전 요청의 결과를 무시한다. 새 주문, 보고서 캐시 및 화면은 보존한다.
- 합성 주문의 동일한 GET 재조회와 정상 수정 원고 복구, 원문 및 주문 기록 불변, 잘못된 접근 토큰, 사용자가 바뀌는 중에 도착한 응답, 로컬 QA 구별을 확인했다. 독립 검수에서 기존 GET 2회 / 새 POST 0회, 늦은 응답 10건 차단과 고객 문구 합격을 확인했다.
- 변경 파일: server.js, report-api-contract.js, live-report-ui.js.
- 추가 자동 검수: report-paid-quality-unavailable-http-tests.js, report-paid-quality-unavailable-ui-tests.js. 기존 report-review, report-timing, report-checkout-ui도 통과. 실제 모바일 기기와 운영 결제·고객지원은 미검증.

## 잔여 품질 기준
기존 주문이 보고서 조회 시 404 또는 기술 검수 실패로 반환되는 경우의 별도 안내, 주문 번호를 통한 실제 고객지원·환불 대응, 전체 유료 원고의 독립 편집 검수를 완료해야 한다. 이 수정은 출시의 일부이며 실제 결제·환불·유료 생성·운영 배포를 실행하지 않았다. 출시 보류.

- 09:44 independent second verified paid terminal-state fix exact separate: corrupted-ready technical validation and generation-failed 422 now safe distinct PAID_REPORT_STORED_UNAVAILABLE / PAID_REPORT_GENERATION_UNAVAILABLE; existing bound order/job/token retained, same GET-only relookup, no raw diagnostic export or new analysis/pay/refund. Prior quality path/local QA old errors/ready archive/processing503 preserved, missing404 intentionally unchanged. Independent actual HTTP/UI VM and 14 varied owner-switch controls PASS, exact customer Korean wording editor DEV ACCEPT two cases. Root exact source tests pass. Next missing404 needs checkout status read-only owner proof (job and token + stored order matching, returned bound state/deliveryStatus missing, no automatic retry/refund); report endpoint alone lacks owner proof for missing object. No deployment or payment.

## 2026-12-31 18:07 추가 복구
실제 결제와 연결된 보고서 조회가 404일 때, 404 자체로 결제 여부를 추측하지 않는다. 기존 주문 힌트와 접근 권한이 일치할 때에만 기존 주문 상태를 읽고, 서버에서 해당 주문·작업·미발견 상태를 확인하면 주문 번호를 제공한다. 작업과 주문 기록을 유지하고 기존 보고서만 재조회할 수 있도록 안내한다. 새로운 결제나 생성, 자동 환불을 실행하지 않는다. 알 수 없는 주문이나 다른 사용자의 응답은 기존 경로로 처리하고, 조회 중 사용자가 바뀌면 늦게 도착한 응답을 무시한다. 실제 합성 결제 원장 및 HTTP·화면 모의 검증, 독립 소유권 변조 및 경합 검수, 문구 검수 통과. 실제 운영 지원과 결제·환불 수행은 별도 검증 필요.

## 주문 연결 안전 검수
관리자 환불 검수에서 보고서 작업 번호만 일치하고 결제 원장에 연결된 주문 번호는 다른 변조 상태를 발견했다. 원장 연결의 주문 번호도 정확히 일치해야 다음 검증으로 진행하도록 차단했다. 잘못되거나 누락된 주문 번호 다섯 사례는 합성 관리자 검사와 모의 환불에서 외부 통신 전에 모두 차단되며 기록은 그대로 유지됐다. 올바른 주문과 기존 명시 승인, 한 번만 처리, 불명확한 결과 재시도 방지 규칙은 유지한다. 실제 환불은 실행하지 않았다. 아직 조회 불가·중단·저장 오류의 실제 고객지원과 운영 환불 정책 및 승인 경로가 확정되지 않았다.
