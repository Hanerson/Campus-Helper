package com.campushelper.domain.task;

public enum TaskState {
    PUBLISHED(0, "待接单"),
    ACCEPTED(1, "已接单"),
    PENDING_CONFIRM(2, "待确认"),
    COMPLETED(3, "已完成"),
    RATED(4, "已评价"),
    CANCELLED(5, "已撤销");

    private final int code;
    private final String label;

    TaskState(int code, String label) {
        this.code = code;
        this.label = label;
    }

    public int code() {
        return code;
    }

    public String label() {
        return label;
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
