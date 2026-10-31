package com.campushelper.domain.task;

import com.campushelper.entity.Task;

import java.math.BigDecimal;

public final class ScorePolicy {

    private ScorePolicy() {
    }

    public static int rewardOf(Task task) {
        try {
            return new BigDecimal(task.getPrice().replace("￥", "").replace("¥", "").trim()).intValue();
        } catch (Exception e) {
            return 0;
        }
    }

    public static int onConfirm(Task task) {
        int base = 100 + Math.floorDiv(rewardOf(task) * 3, 10);
        return base + (Integer.valueOf(1).equals(task.getIsUrgent()) ? 30 : 0);
    }

    public static int onRatedAsAccepter(Task task, int rating) {
        int base = rewardOf(task) * 5 + (Integer.valueOf(1).equals(task.getIsUrgent()) ? 30 : 0);
        return (int) Math.floor(base * (rating - 5) * 0.1);
    }

    public static int onRatedAsPublisher(int rating) {
        return rating >= 7 ? 30 : 0;
    }
}
