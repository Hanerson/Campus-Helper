package com.campushelper.domain.task.event;

public record TaskWithdrawnEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
