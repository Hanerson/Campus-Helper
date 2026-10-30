package com.campushelper.domain.task.exception;

import com.campushelper.domain.task.TaskAction;
import com.campushelper.domain.task.TaskState;

public class IllegalTaskTransitionException extends RuntimeException {
    public IllegalTaskTransitionException(TaskState from, TaskAction action) {
        super("任务当前状态为「" + from.label() + "」，不能执行「" + action.label() + "」");
    }

    public IllegalTaskTransitionException(TaskState from, String reason) {
        super("任务当前状态为「" + from.label() + "」，" + reason);
    }
}
