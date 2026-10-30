package com.campushelper.domain.task;

public enum TaskAction {
    ACCEPT("接单"),
    WITHDRAW("取消接单"),
    MARK_DELIVERED("标记已送达"),
    CONFIRM("确认完成"),
    RATE("评价"),
    CANCEL("撤销任务");

    private final String label;

    TaskAction(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
