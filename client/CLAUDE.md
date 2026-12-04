# 클라이언트 코드 작성 지침 (React + Vite + TypeScript)

> `client/` 아래 코드를 작성·수정하기 전에 이 문서를 먼저 확인한다.
> 대부분의 React 팀이 따르는 일반적인 관례를 기준으로 했다.

## 1. 기술 스택
- React + Vite + TypeScript (`npm create vite@latest` 의 `react-ts` 템플릿)
- 린트/포맷: oxlint (Vite 템플릿 기본, `.oxlintrc.json`) + Prettier
  - TypeScript 7은 ESLint(typescript-eslint)가 쓰는 API를 제공하지 않아 oxlint를 사용한다. (2026-12-04 사용자 결정)
- 테스트: Vitest + React Testing Library
- 상태 관리·데이터 패칭 라이브러리(Redux, React Query 등)는 지금 범위에서 쓰지 않는다. `useState`, `useEffect`, 커스텀 훅으로 충분하다.
- 새 패키지는 꼭 필요할 때만 추가하고, 추가 이유를 설명한다.

## 2. 폴더 구조 — 기능 단위
```
src/
├── main.tsx
├── App.tsx
├── api/              # 서버 통신만 담당
│   ├── client.ts         # fetch 공통 래퍼 (base URL, 에러 처리)
│   └── todos.ts          # getTodos, createTodo, updateTodo, deleteTodo
├── features/todos/   # 할 일 기능
│   ├── components/       # TodoInput, TodoList, TodoItem, TodoFilter
│   ├── hooks/            # useTodos
│   └── types.ts          # Todo, TodoFilter 타입
└── styles/
```

## 3. TypeScript 규칙
- `tsconfig`의 `strict: true`를 유지한다.
- `any` 금지. 모르는 값은 `unknown`으로 받고 좁힌다.
- 서버 응답 타입(`Todo` 등)은 `types.ts`에 정의하고, 서버 DTO(`TodoResponse`)와 필드를 맞춘다.
- props 타입은 컴포넌트 바로 위에 `type XxxProps = {...}`로 선언한다.

## 4. 컴포넌트 규칙
- 함수 컴포넌트 + 훅만 사용한다. 클래스 컴포넌트 금지.
- 파일 하나에 컴포넌트 하나, 파일명 = 컴포넌트명 (PascalCase, 예: `TodoItem.tsx`).
- 컴포넌트는 화면 표시에 집중하고, 데이터 로직은 커스텀 훅(`useTodos`)으로 분리한다.
- 리스트 렌더링의 `key`는 서버 `id`를 쓴다. 배열 index를 key로 쓰지 않는다.
- 상태는 최소한으로 둔다. 계산으로 얻을 수 있는 값(예: 필터된 목록, 남은 개수)은 state로 저장하지 않고 렌더링 중에 계산한다.
- 상태는 직접 변경하지 않는다(불변성). `todos.push(...)` 대신 `[...todos, newTodo]`.
- DOM을 직접 조작하지 않는다(`document.querySelector` 등). 필요하면 `useRef`.

## 5. 서버 통신 규칙
- 컴포넌트에서 `fetch`를 직접 호출하지 않는다. 반드시 `src/api/`의 함수를 거친다.
- 서버 주소는 환경 변수 `VITE_API_BASE_URL`로 관리한다 (`.env.local`, 기본값 `http://localhost:8080`). 하드코딩 금지.
- 모든 요청은 **로딩 / 에러 / 성공** 세 가지 상태를 화면에 반영한다.
- 실패한 응답(`!response.ok`)은 에러로 던지고, 사용자에게 알 수 있는 메시지를 보여준다.
- 서버 에러 응답은 `ProblemDetail` 형식(`title`, `detail`, `status`)이다.

## 6. 접근성과 UI
- 클릭 가능한 요소는 `<button>`을 쓴다. `<div onClick>` 금지.
- 입력창에는 `<label>` 또는 `aria-label`을 단다.
- 폼은 `<form onSubmit>`으로 만들어 Enter 키로도 제출되게 한다.
- 빈 제목은 클라이언트에서도 막는다(서버 검증과 별개로).

## 7. 네이밍과 스타일
- 컴포넌트·타입: PascalCase / 변수·함수: camelCase / 상수: UPPER_SNAKE_CASE
- 커스텀 훅은 `use`로 시작한다.
- 이벤트 핸들러 이름: 내부 함수는 `handleXxx`, props로 받는 것은 `onXxx`.
- 스타일은 일반 CSS 파일 또는 CSS Modules를 쓴다. 인라인 스타일 남용 금지.
- 커밋 전 `npm run lint`가 통과해야 한다.

## 8. 테스트
- 사용자 관점으로 테스트한다: 화면의 텍스트·역할(`getByRole`, `getByLabelText`)로 요소를 찾는다. 내부 state를 검사하지 않는다.
- 서버 호출은 `src/api` 함수를 mock해서 테스트한다.

## 9. 작업 방식
- 한 번에 컴포넌트 하나 또는 기능 하나만 만들고, 브라우저에서 확인한 뒤 다음으로 넘어간다.
- 실행: `npm run dev` (http://localhost:5173) / 테스트: `npm test` / 린트: `npm run lint`
- 서버(8080)가 실행 중이어야 실제 데이터가 보인다.
