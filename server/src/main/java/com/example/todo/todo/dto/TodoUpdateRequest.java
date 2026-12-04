package com.example.todo.todo.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Size;

/**
 * 부분 수정 요청. null인 필드는 바꾸지 않는다.
 */
public record TodoUpdateRequest(
        @Size(max = 100, message = "제목은 100자 이하로 입력해 주세요.")
        String title,
        Boolean completed) {

    /** 검증 전에 앞뒤 공백을 제거해, 길이 제한이 실제 저장될 제목 기준으로 적용되게 한다. */
    public TodoUpdateRequest {
        title = title == null ? null : title.strip();
    }

    @AssertTrue(message = "제목을 입력해 주세요.")
    public boolean isTitleValid() {
        return title == null || !title.isBlank();
    }
}
