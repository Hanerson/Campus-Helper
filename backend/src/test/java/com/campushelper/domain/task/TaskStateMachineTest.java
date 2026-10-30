package com.campushelper.domain.task;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TaskStateMachineTest {

    @Test
    void publishedCanBeAccepted() {
        assertEquals(TaskState.ACCEPTED, TaskStateMachine.next(TaskState.PUBLISHED, TaskAction.ACCEPT));
    }

    @Test
    void publishedCanBeCancelled() {
        assertEquals(TaskState.CANCELLED, TaskStateMachine.next(TaskState.PUBLISHED, TaskAction.CANCEL));
    }

    @Test
    void acceptedCanBeWithdrawnBackToPublished() {
        assertEquals(TaskState.PUBLISHED, TaskStateMachine.next(TaskState.ACCEPTED, TaskAction.WITHDRAW));
    }

    @Test
    void acceptedCannotBeAcceptedAgain() {
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.ACCEPTED, TaskAction.ACCEPT));
    }

    @Test
    void pendingConfirmCanBeCompleted() {
        assertEquals(TaskState.COMPLETED, TaskStateMachine.next(TaskState.PENDING_CONFIRM, TaskAction.CONFIRM));
    }

    @Test
    void cancelledIsTerminal() {
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.CANCELLED, TaskAction.ACCEPT));
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.CANCELLED, TaskAction.CONFIRM));
    }

    @Test
    void completedCanOnlyTransitionOnRate() {
        assertEquals(TaskState.RATED, TaskStateMachine.next(TaskState.COMPLETED, TaskAction.RATE));
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.COMPLETED, TaskAction.CANCEL));
    }

    @Test
    void transitionErrorMessageUsesChineseLabels() {
        IllegalTaskTransitionException ex = assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.ACCEPTED, TaskAction.ACCEPT));
        assertTrue(ex.getMessage().contains("「已接单」"));
        assertTrue(ex.getMessage().contains("「接单」"));
        assertFalse(ex.getMessage().contains("ACCEPTED"));
        assertFalse(ex.getMessage().contains("ACCEPT"));
    }

    @Test
    void codeRoundTrip() {
        for (TaskState state : TaskState.values()) {
            assertEquals(state, TaskState.of(state.code()));
        }
    }
}
