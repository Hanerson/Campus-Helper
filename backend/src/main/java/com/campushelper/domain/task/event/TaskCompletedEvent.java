package com.campushelper.domain.task.event;

public record TaskCompletedEvent(Long taskId, String taskTitle, String accepterStuId, int scoreEarned) {}
