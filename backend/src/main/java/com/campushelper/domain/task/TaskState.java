package com.campushelper.domain.task;

public enum TaskState {
    PUBLISHED(0),
    ACCEPTED(1),
    PENDING_CONFIRM(2),
    COMPLETED(3),
    RATED(4),
    CANCELLED(5);

    private final int code;

    TaskState(int code) {
        this.code = code;
    }

    public int code() {
        return code;
    }

    public static TaskState of(int code) {
        for (TaskState state : values()) {
            if (state.code == code) {
                return state;
            }
        }
        throw new IllegalArgumentException("未知任务状态: " + code);
    }
}
