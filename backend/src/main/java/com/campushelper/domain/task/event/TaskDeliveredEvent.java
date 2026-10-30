package com.campushelper.domain.task.event;

public record TaskDeliveredEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
