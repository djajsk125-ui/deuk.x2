# 득득2 블로그 자동화

## 동작 및 확인된 상태
- 블로그: 득득2 (`https://deuk-2x.tistory.com/`)
- 플랫폼: 티스토리, 자동 작업은 임시저장까지만 합니다. 어떤 발행도 하지 않습니다.
- 쿠팡 파트너스는 `config/settings.json`의 `affiliate.coupangEnabled`로 제어하며 현재 `false`입니다.
- 2026-12-11 실제 Edge 로그인 세션 연결을 확인했고, 테스트 글 `[자동화 테스트] 득득2 임시저장 확인용 글`이 임시저장 목록에 나타났습니다. 새로 편집기에서 열어 제목, 문단, 소제목, 굵은 강조, 공식 링크, 두 태그가 남아 있음을 확인했습니다. 두 차례 순차 테스트를 거쳐 현재 저장 목록은 14편(기존 12 + 테스트 2)입니다. 테스트 글은 계정의 임시저장에 남아 있습니다.
- Windows 작업 스케줄러 조회는 이 실행 환경의 CIM/`schtasks` 오류로 확인되지 않았습니다. Codex 예약 작업은 현재 대화에 매일 정오 반복으로 등록했으며, 실행 당시 PC와 로그인 세션이 사용 가능해야 합니다.

## 파일 구조
- `AGENTS.md`: 다음 세션 지침
- `skills/deuddeuk2-content/SKILL.md`: `$deuddeuk2-content` 재사용 스킬
- `references/내규칙.md`: 사용자 원본 v1.3 보존
- `skills/deuddeuk2-content/references/`: 적용 글쓰기 및 티스토리 규칙
- `config/settings.json`: 플랫폼, 목표, 제휴·발행 안전 설정
- `scripts/`: 로컬 검증, 티스토리 UI 저장, 일일 실행 래퍼
- `drafts/inbox/`: 원격 저장 전에 보존하는 JSON 초안
- `drafts/saved/`: 검증 완료한 로컬 초안
- `data/history.json`: 기존 초안 제목 및 처리 주제 중복 방지 이력
- `logs/`: 실행 기록

## 사용
Node.js 20+ 설치 후 `npm install`, `npm run drafts:check` 실행. 사용자 직접 최초 로그인은 `npm run tistory:login`으로 전용 브라우저에 접속해 완료합니다. 로그인 확인은 `npm run tistory:inspect`, 저장 목록은 `npm run tistory:list`, 초안 저장은 `npm run tistory:save`입니다.

콘텐츠 조사는 매일 10편 목표로 모든 소재군을 넓혀 탐색합니다. 지정한 네이버 블로그 공개 목록과 RSS를 중복 확인에 사용하고, 행사 사실과 기한은 공식 출처에서 별도로 검증합니다. 접근 범위가 불완전하거나 확인 가능한 행사가 10개 미만이면 허위·종료 이벤트로 채우지 않고 사유를 기록합니다. 중복은 `data/history.json`을 기준으로 검사합니다. 초안 JSON을 로컬에 먼저 만들고 난 뒤 UI 저장을 시도합니다.

## 보안
`browser-profile/`, 인증정보, 로컬 실행기록 및 초안은 공개 저장소에 넣지 않습니다. 브라우저 로그인과 보안 확인을 우회하지 않습니다. 로그인 만료는 제한된 시도 후 `needs_login`으로 기록합니다.

## 제한
티스토리 계정의 연속 다건 저장 및 최대 임시저장 개수 한도는 아직 실제 검증하지 않았습니다. 테스트 과정에서 단일 저장만 확인했습니다. Codex 예약 실행이 PC 오프라인/로그아웃 상태에서 성공을 보장하지 않으며 해당 실행은 실패로 처리해야 합니다.



