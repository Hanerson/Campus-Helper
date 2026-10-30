package com.campushelper.domain.task;

public enum AcceptanceState {
    ACCEPTED(0),
    PENDING_CONFIRM(1),
    COMPLETED(2),
    RATED(3),
    CANCELLED(4);

    private final int code;

    AcceptanceState(int code) {
        this.code = code;
    }

    public int code() {
        return code;
    }
}
