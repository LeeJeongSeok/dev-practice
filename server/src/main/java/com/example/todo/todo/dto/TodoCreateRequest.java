package com.example.todo.todo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TodoCreateRequest(
        @NotBlank(message = "제목을 입력해 주세요.")
        @Size(max = 100, message = "제목은 100자 이하로 입력해 주세요.")
        String title) {

    /** 검증 전에 앞뒤 공백을 제거해, 길이 제한이 실제 저장될 제목 기준으로 적용되게 한다. */
    public TodoCreateRequest {
        title = title == null ? null : title.strip();
    }
}
