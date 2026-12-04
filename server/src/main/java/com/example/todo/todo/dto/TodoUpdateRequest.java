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

    @AssertTrue(message = "제목을 입력해 주세요.")
    public boolean isTitleValid() {
        return title == null || !title.isBlank();
    }
}
