package com.example.todo.todo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;

import com.example.todo.todo.dto.TodoCreateRequest;
import com.example.todo.todo.dto.TodoResponse;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TodoServiceTest {

    @Mock
    private TodoRepository todoRepository;

    @InjectMocks
    private TodoService todoService;

    @Test
    void create는_저장한_할일을_응답으로_돌려준다() {
        given(todoRepository.save(any(Todo.class))).willAnswer(invocation -> invocation.getArgument(0));

        TodoResponse response = todoService.create(new TodoCreateRequest("장보기"));

        assertThat(response.title()).isEqualTo("장보기");
        assertThat(response.completed()).isFalse();
    }

    @Test
    void findAll은_저장소의_최신순_목록을_변환한다() {
        given(todoRepository.findAllByOrderByIdDesc()).willReturn(List.of(new Todo("B"), new Todo("A")));

        List<TodoResponse> responses = todoService.findAll();

        assertThat(responses).extracting(TodoResponse::title).containsExactly("B", "A");
    }
}
