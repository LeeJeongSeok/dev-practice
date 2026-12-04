# 할 일 관리 앱 (dev-practice)

바이브 코딩 연습용 서버-클라이언트 프로젝트입니다.

- `server/` — Spring Boot 4 (Java 25, Gradle, H2 파일 DB) · http://localhost:8080
- `client/` — React + Vite + TypeScript · http://localhost:5173

## 실행 방법

터미널 두 개에서 각각 실행합니다.

```bash
cd server && ./gradlew bootRun
```

```bash
cd client && npm install && npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.
클라이언트가 서버 주소를 읽을 수 있도록 `client/.env.example`을 `client/.env.local`로 복사해 두세요. 없으면 기본값 `http://localhost:8080`을 씁니다.

## API

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/todos` | 목록 조회 (최신순) |
| POST | `/api/todos` | 추가 `{"title": "장보기"}` → 201 |
| PATCH | `/api/todos/{id}` | 수정 `{"title"?: "...", "completed"?: true}` |
| DELETE | `/api/todos/{id}` | 삭제 → 204 |

에러는 `ProblemDetail`(RFC 9457) 형식으로 응답합니다.

## 테스트와 검사

```bash
cd server && ./gradlew test
```

```bash
cd client && npm test -- --run && npm run lint
```

## DB 들여다보기

서버 실행 중 http://localhost:8080/h2-console 접속
JDBC URL: `jdbc:h2:file:./data/todo-db`, 사용자 `sa`, 비밀번호 없음

## 코드 작성 지침

코드를 수정하기 전에 `server/CLAUDE.md`, `client/CLAUDE.md`를 먼저 확인합니다.
