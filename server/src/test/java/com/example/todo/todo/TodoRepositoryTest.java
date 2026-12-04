package com.example.todo.todo;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

@DataJpaTest
class TodoRepositoryTest {

    @Autowired
    private TodoRepository todoRepository;

    @Test
    void 저장하면_id와_생성시각이_채워지고_미완료_상태다() {
        Todo saved = todoRepository.saveAndFlush(new Todo("장보기"));

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.isCompleted()).isFalse();
    }

    @Test
    void 제목의_앞뒤_공백을_제거한다() {
        assertThat(new Todo("  운동  ").getTitle()).isEqualTo("운동");
    }

    @Test
    void 최신순으로_조회한다() {
        todoRepository.save(new Todo("A"));
        todoRepository.save(new Todo("B"));

        List<String> titles = todoRepository.findAllByOrderByIdDesc().stream()
                .map(Todo::getTitle)
                .toList();

        assertThat(titles).containsExactly("B", "A");
    }
}
