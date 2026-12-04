package com.example.todo.todo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.example.todo.todo.dto.TodoCreateRequest;
import com.example.todo.todo.dto.TodoResponse;
import com.example.todo.todo.dto.TodoUpdateRequest;
import java.util.List;
import java.util.Optional;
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

    @Test
    void update는_completed가_true면_완료_처리한다() {
        given(todoRepository.findById(1L)).willReturn(Optional.of(new Todo("장보기")));

        TodoResponse response = todoService.update(1L, new TodoUpdateRequest(null, true));

        assertThat(response.completed()).isTrue();
        assertThat(response.title()).isEqualTo("장보기");
    }

    @Test
    void update는_completed가_false면_다시_진행중으로_바꾼다() {
        Todo todo = new Todo("장보기");
        todo.complete();
        given(todoRepository.findById(1L)).willReturn(Optional.of(todo));

        TodoResponse response = todoService.update(1L, new TodoUpdateRequest(null, false));

        assertThat(response.completed()).isFalse();
    }

    @Test
    void update는_title이_있으면_제목을_바꾸고_완료상태는_유지한다() {
        given(todoRepository.findById(1L)).willReturn(Optional.of(new Todo("장보기")));

        TodoResponse response = todoService.update(1L, new TodoUpdateRequest("  마트 가기 ", null));

        assertThat(response.title()).isEqualTo("마트 가기");
        assertThat(response.completed()).isFalse();
    }

    @Test
    void 없는_id를_update하면_TodoNotFoundException을_던진다() {
        given(todoRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> todoService.update(99L, new TodoUpdateRequest(null, true)))
                .isInstanceOf(TodoNotFoundException.class);
    }

    @Test
    void delete는_찾은_할일을_삭제한다() {
        Todo todo = new Todo("장보기");
        given(todoRepository.findById(1L)).willReturn(Optional.of(todo));

        todoService.delete(1L);

        verify(todoRepository).delete(todo);
    }

    @Test
    void 없는_id를_delete하면_TodoNotFoundException을_던진다() {
        given(todoRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> todoService.delete(99L))
                .isInstanceOf(TodoNotFoundException.class);
    }
}
