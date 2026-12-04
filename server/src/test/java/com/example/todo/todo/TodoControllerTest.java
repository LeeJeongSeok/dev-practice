package com.example.todo.todo;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.todo.todo.dto.TodoCreateRequest;
import com.example.todo.todo.dto.TodoResponse;
import com.example.todo.todo.dto.TodoUpdateRequest;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(TodoController.class)
class TodoControllerTest {

    private static final Instant CREATED_AT = Instant.parse("2026-12-04T10:00:00Z");

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TodoService todoService;

    @Test
    void 목록을_조회하면_200과_배열을_반환한다() throws Exception {
        given(todoService.findAll()).willReturn(List.of(new TodoResponse(1L, "장보기", false, CREATED_AT)));

        mockMvc.perform(get("/api/todos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].title").value("장보기"))
                .andExpect(jsonPath("$[0].completed").value(false))
                .andExpect(jsonPath("$[0].createdAt").value("2026-12-04T10:00:00Z"));
    }

    @Test
    void 생성하면_201과_Location_헤더를_반환한다() throws Exception {
        given(todoService.create(any(TodoCreateRequest.class)))
                .willReturn(new TodoResponse(1L, "장보기", false, CREATED_AT));

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"장보기\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/todos/1"))
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void 공백_제목으로_생성하면_400_ProblemDetail을_반환한다() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(400));

        verify(todoService, never()).create(any());
    }

    @Test
    void 백자를_넘는_제목은_400을_반환한다() throws Exception {
        String title = "가".repeat(101);

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"" + title + "\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 잘못된_JSON이면_400_ProblemDetail을_반환한다() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{title:"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void 완료로_PATCH하면_200과_바뀐_할일을_반환한다() throws Exception {
        given(todoService.update(eq(1L), any(TodoUpdateRequest.class)))
                .willReturn(new TodoResponse(1L, "장보기", true, CREATED_AT));

        mockMvc.perform(patch("/api/todos/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"completed\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));
    }

    @Test
    void 삭제하면_204와_빈_본문을_반환한다() throws Exception {
        mockMvc.perform(delete("/api/todos/1"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        verify(todoService).delete(1L);
    }

    @Test
    void 없는_id에_PATCH하면_404_ProblemDetail을_반환한다() throws Exception {
        given(todoService.update(eq(99L), any(TodoUpdateRequest.class)))
                .willThrow(new TodoNotFoundException(99L));

        mockMvc.perform(patch("/api/todos/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"completed\":true}"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("할 일을 찾을 수 없습니다. id=99"));
    }

    @Test
    void 없는_id에_DELETE하면_404를_반환한다() throws Exception {
        willThrow(new TodoNotFoundException(99L)).given(todoService).delete(99L);

        mockMvc.perform(delete("/api/todos/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void 공백_제목으로_PATCH하면_400을_반환한다() throws Exception {
        mockMvc.perform(patch("/api/todos/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"   \"}"))
                .andExpect(status().isBadRequest());

        verify(todoService, never()).update(any(), any());
    }

    @Test
    void 검증에_실패하면_detail에_한글_안내문을_담는다() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("제목을 입력해 주세요."));
    }

    @Test
    void 공백_제목으로_PATCH하면_detail에_한글_안내문을_담는다() throws Exception {
        mockMvc.perform(patch("/api/todos/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("제목을 입력해 주세요."));
    }

    @Test
    void 앞뒤_공백을_빼면_백자인_제목은_생성할_수_있다() throws Exception {
        String title = "가".repeat(100);
        given(todoService.create(any(TodoCreateRequest.class)))
                .willReturn(new TodoResponse(1L, title, false, CREATED_AT));

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"  " + title + "  \"}"))
                .andExpect(status().isCreated());

        verify(todoService).create(new TodoCreateRequest(title));
    }

    @Test
    void 앞뒤_공백을_빼면_백자인_제목으로_수정할_수_있다() throws Exception {
        String title = "가".repeat(100);
        given(todoService.update(eq(1L), any(TodoUpdateRequest.class)))
                .willReturn(new TodoResponse(1L, title, false, CREATED_AT));

        mockMvc.perform(patch("/api/todos/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"  " + title + "  \"}"))
                .andExpect(status().isOk());

        verify(todoService).update(1L, new TodoUpdateRequest(title, null));
    }
}
