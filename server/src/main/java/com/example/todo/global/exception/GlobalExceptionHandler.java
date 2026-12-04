package com.example.todo.global.exception;

import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * 모든 API 예외를 ProblemDetail(RFC 9457) 형식으로 응답한다.
 * 검증 실패, 잘못된 JSON 등 Spring MVC 표준 예외는 상위 클래스가 처리한다.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
}
