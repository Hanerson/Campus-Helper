package com.campushelper.service;

import com.campushelper.common.UserContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * 任务评价服务
 */
@Service
@RequiredArgsConstructor
public class TaskRatingService {

    private final TaskLifecycleService lifecycleService;

    /**
     * 发布人评价接单人
     * @param taskId 任务ID
     * @param rating 评分(1-10)
     * @param comment 评价内容
     * @return 操作结果
     */
    public Map<String, Object> rateAccepter(Long taskId, Integer rating, String comment) {
        int score = lifecycleService.rateAccepter(taskId, UserContext.getCurrentId(), rating, comment);
        return Map.of("success", true, "message", "评价成功", "scoreEarned", score);
    }

    /**
     * 接单人评价发布人
     * @param taskId 任务ID
     * @param rating 评分(1-10)
     * @param comment 评价内容
     * @return 操作结果
     */
    public Map<String, Object> ratePublisher(Long taskId, Integer rating, String comment) {
        int score = lifecycleService.ratePublisher(taskId, UserContext.getCurrentId(), rating, comment);
        return Map.of("success", true, "message", "评价成功", "scoreEarned", score);
    }
}
