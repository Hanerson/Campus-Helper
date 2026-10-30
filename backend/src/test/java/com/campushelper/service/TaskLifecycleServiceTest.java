package com.campushelper.service;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.entity.Task;
import com.campushelper.mapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.context.ApplicationEventPublisher;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class TaskLifecycleServiceTest {

    @Mock TaskAccepterMapper taskMapper;
    @Mock TaskAcceptanceMapper acceptanceMapper;
    @Mock TaskRatingMapper ratingMapper;
    @Mock ApplicationEventPublisher events;

    private TaskLifecycleService service;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        service = new TaskLifecycleService(taskMapper, acceptanceMapper, ratingMapper, events);
    }

    private Task task(int id, String publisher, int status, int version) {
        Task t = new Task();
        t.setId((long) id);
        t.setPublisherStuId(publisher);
        t.setCompletionStatus(status);
        t.setVersion(version);
        t.setTitle("帮忙取快递");
        return t;
    }

    @Test
    void cannotAcceptOwnTask() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 0));
        assertThrows(PermissionDeniedException.class, () -> service.accept(1L, "241250001"));
    }

    @Test
    void losingTheVersionRaceThrowsConflict() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 3));
        when(acceptanceMapper.tryAccept(1L, 3, "241250002")).thenReturn(0);

        assertThrows(TaskConflictException.class, () -> service.accept(1L, "241250002"));
        verifyNoInteractions(events);
    }

    @Test
    void cannotDeliverBeforeAccepted() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 0));
        assertThrows(IllegalTaskTransitionException.class, () -> service.markDelivered(1L, "241250002"));
    }

    @Test
    void successfulAcceptPublishesEvent() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 3));
        when(acceptanceMapper.tryAccept(1L, 3, "241250002")).thenReturn(1);
        when(acceptanceMapper.upsertAcceptance(1L, "241250002")).thenReturn(1);

        service.accept(1L, "241250002");

        verify(events).publishEvent(any(Object.class));
    }
}
