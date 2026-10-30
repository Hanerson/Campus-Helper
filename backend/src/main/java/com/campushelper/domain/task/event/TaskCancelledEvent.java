package com.campushelper.domain.task.event;

public record TaskCancelledEvent(Long taskId, String taskTitle, String publisherStuId) {}
