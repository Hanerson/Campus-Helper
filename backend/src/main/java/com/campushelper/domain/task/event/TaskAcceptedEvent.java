package com.campushelper.domain.task.event;

public record TaskAcceptedEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
