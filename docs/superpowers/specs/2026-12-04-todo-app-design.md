# 할 일 관리 앱 설계

## 목적
바이브 코딩 연습. 서버와 클라이언트가 나뉜 구조의 앱을 AI와 작업을 주고받으며 작게 만들고 바로 확인하는 흐름에 익숙해지는 것이 목표다. 완성도보다 반복 과정이 중요하다.

## 목표 / 범위 밖
- 목표: 할 일 추가·조회·수정·삭제, 완료 체크, 전체/진행 중/완료 필터
- 범위 밖 (이후 확장 과제): 로그인, 배포, 마감일·우선순위

## 접근 방식
| 선택지 | 장단점 | 결정 |
|---|---|---|
| React + Express(TS) | 언어가 하나라 반복이 가장 빠름 | - |
| React + FastAPI | 코드가 짧고 Swagger 자동 생성, 언어 두 개 | - |
| React + Spring Boot | 실무·취업에 가깝고 구조가 정형화됨, 코드 양이 많음 | **사용자 선택** |

## 구조
```
dev-practice/
├── server/   Spring Boot (Java 25, Gradle)  — 포트 8080
└── client/   React + Vite (TypeScript)      — 포트 5173
```

## 서버
- Spring Web, Spring Data JPA, Validation, H2(파일 모드, 콘솔 활성화)
- 클라이언트 origin(`http://localhost:5173`)에 대해 CORS 허용
- Todo: `id`, `title`, `completed`, `createdAt`

| 메서드 | 경로 | 동작 |
|---|---|---|
| GET | `/api/todos` | 목록 조회 |
| POST | `/api/todos` | 추가 |
| PATCH | `/api/todos/{id}` | 제목 수정 / 완료 체크 |
| DELETE | `/api/todos/{id}` | 삭제 |

## 클라이언트
- 입력창 + 추가 버튼, 목록(체크박스, 삭제 버튼), 전체/진행 중/완료 필터
```
[ 할 일을 입력하세요...        ] [추가]
 전체 | 진행중 | 완료
 ☐ 장보기                      ✕
 ☑ 운동하기                    ✕
```

## 진행 방식
"서버 API 하나 → 테스트 → 화면 연결" 순서로 작게 나눠 진행하고, 단계마다 실행해 확인한다.
코드 작성 전 `server/CLAUDE.md`, `client/CLAUDE.md` 지침을 확인한다.

## Claude가 정한 사항 (변경 가능)
H2 파일 모드, 포트 번호, 화면 구성, 진행 방식, 각 지침 문서의 세부 규칙.
