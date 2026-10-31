package com.campushelper.domain.task.exception;

public class TaskNotFoundException extends RuntimeException {
    public TaskNotFoundException(Long taskId) {
        super("任务不存在或已下架: " + taskId);
    }
}
