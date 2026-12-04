# dev-practice — 할 일 관리 앱

바이브 코딩 연습용 서버-클라이언트 프로젝트.
설계: `docs/superpowers/specs/2026-12-04-todo-app-design.md`

## 새 세션을 시작하면
1. **`docs/PROGRESS.md`를 먼저 읽는다** — 현재 상태, 지금까지 한 일, 다음 할 일 후보
2. 이유가 궁금한 설정은 `docs/decisions.md`에서 확인한다
3. 작업을 마치면 같은 커밋에서 `docs/PROGRESS.md`를 갱신하고, 새 결정은 `docs/decisions.md`에 추가한다

## 구조
- `server/` — Spring Boot (Java 25, Gradle), 포트 8080
- `client/` — React + Vite + TypeScript, 포트 5173

## 코드 작성 전 필수 규칙
1. **`server/` 코드를 작성·수정하기 전에 반드시 `server/CLAUDE.md`를 읽는다.**
2. **`client/` 코드를 작성·수정하기 전에 반드시 `client/CLAUDE.md`를 읽는다.**
3. 작업을 시작할 때 어떤 지침을 확인했는지 한 줄로 밝힌다. (예: "server/CLAUDE.md 확인 완료")
4. 지침과 다르게 해야 할 이유가 생기면 임의로 바꾸지 말고 먼저 사용자에게 묻는다.
5. API 형식(경로, 필드명, 에러 형식)을 바꾸면 서버와 클라이언트 양쪽을 함께 맞춘다.

## 진행 방식
- 작게 나눠서 진행한다: 서버 API 하나 → 테스트 → 화면 연결.
- 단계마다 실행해서 확인하고, 사용자가 직접 확인할 수 있는 방법(명령어, URL)을 알려준다.
- 범위 밖(로그인, 배포, 마감일·우선순위)은 요청이 있을 때만 추가한다.
