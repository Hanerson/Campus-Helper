package com.campushelper.service;

import com.campushelper.domain.task.AcceptanceState;
import com.campushelper.domain.task.TaskState;
import com.campushelper.domain.task.event.TaskCompletedEvent;
import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.entity.Task;
import com.campushelper.mapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.context.ApplicationEventPublisher;

import static org.junit.jupiter.api.Assertions.assertEquals;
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

    @Test
    void confirmMovesTaskAndAcceptanceStatusAndPublishesEvent() {
        Task t = task(1, "241250001", 2, 0);
        t.setAccepterStuId("241250002");
        t.setPrice("20");
        when(taskMapper.getById(1L)).thenReturn(t);
        when(acceptanceMapper.transitionStatus(1L, 0, 2, 3)).thenReturn(1);
        when(acceptanceMapper.updateAcceptanceStatus(1L, "241250002", 2)).thenReturn(1);

        TaskCompletedEvent event = service.confirm(1L, "241250001");

        verify(acceptanceMapper).transitionStatus(1L, 0, 2, 3);
        verify(acceptanceMapper).updateAcceptanceStatus(1L, "241250002", 2);
        ArgumentCaptor<TaskCompletedEvent> captor = ArgumentCaptor.forClass(TaskCompletedEvent.class);
        verify(events).publishEvent(captor.capture());
        assertEquals(event, captor.getValue());
        assertEquals(1L, captor.getValue().taskId());
        assertEquals("241250002", captor.getValue().accepterStuId());
        assertEquals(106, captor.getValue().scoreEarned());
    }

    @Test
    void confirmThrowsConflictAndPublishesNothingWhenAcceptanceRowMissing() {
        Task t = task(1, "241250001", 2, 0);
        t.setAccepterStuId("241250002");
        when(taskMapper.getById(1L)).thenReturn(t);
        when(acceptanceMapper.transitionStatus(1L, 0, 2, 3)).thenReturn(1);
        when(acceptanceMapper.updateAcceptanceStatus(1L, "241250002", 2)).thenReturn(0);

        assertThrows(TaskConflictException.class, () -> service.confirm(1L, "241250001"));
        verifyNoInteractions(events);
    }

    @Test
    void ratingPromotesToRatedOnlyWhenBothSidesRate() {
        Task t = task(1, "241250001", 3, 0);
        t.setAccepterStuId("241250002");
        when(taskMapper.getByIdForUpdate(1L)).thenReturn(t);
        when(ratingMapper.existsByTaskIdAndType(1L, "publisher")).thenReturn(false);
        when(ratingMapper.existsByTaskIdAndType(1L, "accepter")).thenReturn(false);
        when(ratingMapper.countRaterRoles(1L)).thenReturn(1, 2);
        when(acceptanceMapper.markRated(1L)).thenReturn(1);
        when(acceptanceMapper.updateAcceptanceStatus(1L, "241250002", 3)).thenReturn(1);

        service.rateAccepter(1L, "241250001", 8, "很好");

        verify(acceptanceMapper, never()).markRated(anyLong());
        verify(acceptanceMapper, never()).transitionStatus(anyLong(), anyInt(), anyInt(), anyInt());
        assertEquals(TaskState.COMPLETED.code(), t.getCompletionStatus());

        service.ratePublisher(1L, "241250002", 9, "不错");

        verify(acceptanceMapper).markRated(1L);
        verify(acceptanceMapper).updateAcceptanceStatus(1L, "241250002", AcceptanceState.RATED.code());

        Task rated = task(1, "241250001", TaskState.RATED.code(), 1);
        rated.setAccepterStuId("241250002");
        when(taskMapper.getByIdForUpdate(1L)).thenReturn(rated);
        when(ratingMapper.existsByTaskIdAndType(1L, "publisher")).thenReturn(true);

        TaskConflictException ex = assertThrows(TaskConflictException.class,
                () -> service.rateAccepter(1L, "241250001", 8, "很好"));
        assertEquals("你已经评价过这次互助了", ex.getMessage());
        verify(acceptanceMapper, times(1)).markRated(1L);
    }
}
