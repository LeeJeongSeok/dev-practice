package com.example.todo.todo;

import com.example.todo.todo.dto.TodoCreateRequest;
import com.example.todo.todo.dto.TodoResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    public List<TodoResponse> findAll() {
        return todoRepository.findAllByOrderByIdDesc().stream()
                .map(TodoResponse::from)
                .toList();
    }

    @Transactional
    public TodoResponse create(TodoCreateRequest request) {
        Todo saved = todoRepository.save(new Todo(request.title()));
        return TodoResponse.from(saved);
    }
}
