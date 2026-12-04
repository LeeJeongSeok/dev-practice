# 서버 코드 작성 지침 (Spring Boot)

> `server/` 아래 코드를 작성·수정하기 전에 이 문서를 먼저 확인한다.
> 대부분의 Spring Boot 팀이 따르는 일반적인 관례를 기준으로 했다.

## 1. 기술 스택
- Java 25, Gradle (Kotlin DSL `build.gradle.kts`), Spring Boot 최신 안정 버전 (start.spring.io 기준)
- 의존성: Spring Web, Spring Data JPA, Validation, H2
- 새 의존성은 꼭 필요할 때만 추가하고, 추가 이유를 설명한다.

## 2. 패키지 구조 — 기능(도메인) 단위
```
com.example.todo
├── TodoApplication.java
├── todo/                  # 기능 단위 패키지
│   ├── Todo.java              # 엔티티
│   ├── TodoRepository.java
│   ├── TodoService.java
│   ├── TodoController.java
│   └── dto/                   # 요청/응답 DTO
└── global/                # 공통: 설정, 예외 처리
    ├── config/
    └── exception/
```
- 의존 방향은 `Controller → Service → Repository` 한 방향만 허용한다. 역방향·건너뛰기 금지.

## 3. 계층별 역할
| 계층 | 하는 일 | 하지 않는 일 |
|---|---|---|
| Controller | 요청 받기, 입력 검증(`@Valid`), DTO 변환, 상태 코드 결정 | 비즈니스 로직, Repository 직접 호출 |
| Service | 비즈니스 로직, 트랜잭션 경계 | HTTP 관련 처리(`HttpServletRequest`, `ResponseEntity`) |
| Repository | DB 접근 (`JpaRepository` 상속) | 비즈니스 로직 |

## 4. 코드 규칙
- **의존성 주입은 생성자 주입만** 사용한다. 필드에 `@Autowired` 금지. 주입 필드는 `private final`.
- **엔티티를 API 응답으로 직접 내보내지 않는다.** 요청/응답은 DTO로 하고, DTO는 Java `record`로 만든다.
  - 이름: `TodoCreateRequest`, `TodoUpdateRequest`, `TodoResponse`
- 엔티티 규칙
  - `@Setter`와 public 기본 생성자를 쓰지 않는다. JPA용 기본 생성자는 `protected`.
  - 상태 변경은 의미 있는 메서드로 한다. 예: `todo.complete()`, `todo.changeTitle(...)`
  - `createdAt`은 `@CreationTimestamp` 또는 JPA Auditing으로 자동 설정한다.
- 트랜잭션: Service 클래스에 `@Transactional(readOnly = true)`를 붙이고, 쓰기 메서드에만 `@Transactional`을 붙인다.
- `Optional`을 반환하는 조회에서 `.get()`을 쓰지 않는다. `orElseThrow(...)`로 명확한 예외를 던진다.
- 로그는 SLF4J(`log.info` 등)로 남긴다. `System.out.println` 금지.
- 설정은 `application.yml`에 작성한다. 하드코딩 금지 (포트, CORS origin 등).
- Lombok은 쓰지 않는다. DTO는 `record`로 충분하고, 엔티티는 직접 작성한다.

## 5. REST API 규칙
- 경로는 `/api` 접두사 + 복수 명사: `/api/todos`, `/api/todos/{id}`. URL에 동사 금지.
- 상태 코드
  - 조회·수정 성공 `200 OK`, 생성 `201 Created`(Location 헤더 포함), 삭제 `204 No Content`
  - 입력 오류 `400`, 없는 리소스 `404`
- 부분 수정은 `PATCH`를 쓴다.
- JSON 필드명은 camelCase, 날짜는 ISO-8601 문자열.

## 6. 검증과 예외 처리
- 요청 DTO에 Bean Validation을 붙인다: `@NotBlank`, `@Size(max = 100)` 등. Controller에서 `@Valid`.
- 예외는 `global/exception`의 `@RestControllerAdvice` 한 곳에서 처리한다.
- 에러 응답은 Spring 표준 `ProblemDetail`(RFC 9457) 형식으로 통일한다.
- 없는 리소스는 커스텀 예외(예: `TodoNotFoundException`)로 던지고 404로 변환한다.
- 예외를 잡아서 무시(`catch` 후 아무것도 안 함)하지 않는다.

## 7. 테스트
- JUnit 5 + AssertJ를 사용한다.
- Controller는 `@WebMvcTest` + MockMvc, Repository는 `@DataJpaTest`, Service는 단위 테스트.
- 테스트 메서드 이름은 무엇을 검증하는지 드러나게 짓는다. 예: `제목이_비어있으면_400을_반환한다()`
- 기능을 추가하면 테스트도 함께 추가한다. `./gradlew test`가 통과해야 완료로 본다.

## 8. 네이밍과 스타일
- Google Java Style 기준: 들여쓰기 4칸(Spring 관례), 클래스 PascalCase, 메서드·변수 camelCase, 상수 UPPER_SNAKE_CASE.
- 와일드카드 import(`import java.util.*`) 금지.
- 메서드는 한 가지 일만 하도록 짧게 유지한다.

## 9. 작업 방식
- 한 번에 하나의 API(또는 하나의 기능)만 만들고, 테스트를 통과한 뒤 다음으로 넘어간다.
- 실행: `./gradlew bootRun` / 테스트: `./gradlew test`
- H2 콘솔: `http://localhost:8080/h2-console`
