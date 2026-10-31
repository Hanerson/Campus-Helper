package com.campushelper.domain.task.event;

public record TaskRatedEvent(Long taskId, String taskTitle, String raterStuId, String rateeStuId,
                             String raterRole, int rating, String comment, int scoreEarned) {}
