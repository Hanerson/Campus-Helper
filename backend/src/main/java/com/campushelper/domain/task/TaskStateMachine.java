package com.campushelper.domain.task;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;

import java.util.EnumMap;
import java.util.Map;

public final class TaskStateMachine {

    private static final Map<TaskState, Map<TaskAction, TaskState>> TRANSITIONS = new EnumMap<>(TaskState.class);

    static {
        put(TaskState.PUBLISHED, TaskAction.ACCEPT, TaskState.ACCEPTED);
        put(TaskState.PUBLISHED, TaskAction.CANCEL, TaskState.CANCELLED);
        put(TaskState.ACCEPTED, TaskAction.WITHDRAW, TaskState.PUBLISHED);
        put(TaskState.ACCEPTED, TaskAction.MARK_DELIVERED, TaskState.PENDING_CONFIRM);
        put(TaskState.PENDING_CONFIRM, TaskAction.CONFIRM, TaskState.COMPLETED);
        put(TaskState.COMPLETED, TaskAction.RATE, TaskState.RATED);
    }

    private TaskStateMachine() {
    }

    private static void put(TaskState from, TaskAction action, TaskState to) {
        TRANSITIONS.computeIfAbsent(from, k -> new EnumMap<>(TaskAction.class)).put(action, to);
    }

    public static TaskState next(TaskState from, TaskAction action) {
        Map<TaskAction, TaskState> actions = TRANSITIONS.get(from);
        TaskState to = actions == null ? null : actions.get(action);
        if (to == null) {
            throw new IllegalTaskTransitionException(from, action);
        }
        return to;
    }
}
