# 진행 상황

> 새 세션은 이 문서부터 읽는다. 작업을 마칠 때마다 같은 커밋에서 갱신한다.
> 마지막 갱신: 2026-12-04

## 현재 상태
- 할 일 관리 앱 **1차 완성**, 모든 변경이 `main`에 반영됨 (PR #1~#6 병합 완료)
- 기능: 할 일 추가 · 완료 체크 · 삭제 · 전체/진행중/완료 필터 · 남은 개수 표시
- 테스트: 서버 28개 (`cd server && ./gradlew test`), 클라이언트 40개 (`cd client && npm test -- --run`)
- 실행 방법: `README.md`

## 지금까지 한 일
| 날짜 | 내용 | 기록 |
|---|---|---|
| 2026-12-04 | 설계 · 코드 작성 지침(`server/`, `client/` CLAUDE.md) · 구현 계획 작성 | `docs/superpowers/` |
| 2026-12-04 | 서버 API(조회·생성·수정·삭제, ProblemDetail 에러, CORS) 구현 | `feat/todo-app` |
| 2026-12-04 | 클라이언트(API 계층, useTodos, 입력·목록·필터) 구현 | `feat/todo-app` |
| 2026-12-04 | 최종 리뷰 반영: 한글 검증 메시지, 추가 실패 시 입력 유지, 테스트용 메모리 DB | `feat/todo-app` |
| 2026-12-04 | 개선 5건: 중복 요청 무시, 404 시 목록 제거, 요청 중 표시, 공백 제거 후 길이 검증, 불필요한 CORS 사전 요청 제거 | PR #1~#6 |

## 다음 할 일 후보
설계 문서의 "범위 밖" 항목과 아직 안 한 것들. 우선순위는 사용자와 정한다.
- [ ] 제목 수정 UI (API는 이미 `PATCH`로 지원)
- [ ] 마감일 · 우선순위
- [ ] 로그인 (사용자별 할 일)
- [ ] 배포 (배포 전 H2 콘솔 끄기 필수 — `docs/decisions.md` 참고)
- [ ] 서버 500 에러도 ProblemDetail 형식으로 통일
- [ ] GitHub Actions로 PR마다 테스트 자동 실행

## 작업 규칙 요약
- 코드 작성 전 `server/CLAUDE.md` / `client/CLAUDE.md` 확인
- 개선점마다 브랜치 + PR. 쌓인(stacked) PR은 병합할 때 **"Delete branch"** 를 눌러야 다음 PR의 base가 `main`으로 바뀐다
- 주요 결정은 `docs/decisions.md`에 이유와 함께 기록
