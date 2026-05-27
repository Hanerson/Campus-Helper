package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Result;
import com.campushelper.service.TaskRatingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 任务评价控制器
 */
@RestController
@RequestMapping("/task/rating")
@RequiredArgsConstructor
@Slf4j
public class TaskRatingController {

    private final TaskRatingService taskRatingService;

    /**
     * 发布人评价接单人
     * @param taskId 任务ID
     * @param requestBody 包含rating和comment的请求体
     * @return 评价结果
     */
    @PostMapping("/rate-accepter/{taskId}")
    public Result<Map<String, Object>> rateAccepter(
            @PathVariable Long taskId,
            @RequestBody Map<String, Object> requestBody) {
        
        Integer rating = (Integer) requestBody.get("rating");
        String comment = (String) requestBody.get("comment");
        
        log.info("发布人 {} 评价任务 {} 的接单人，评分: {}", UserContext.getCurrentId(), taskId, rating);
        
        Map<String, Object> result = taskRatingService.rateAccepter(taskId, rating, comment);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    /**
     * 接单人评价发布人
     * @param taskId 任务ID
     * @param requestBody 包含rating和comment的请求体
     * @return 评价结果
     */
    @PostMapping("/rate-publisher/{taskId}")
    public Result<Map<String, Object>> ratePublisher(
            @PathVariable Long taskId,
            @RequestBody Map<String, Object> requestBody) {
        
        Integer rating = (Integer) requestBody.get("rating");
        String comment = (String) requestBody.get("comment");
        
        log.info("接单人 {} 评价任务 {} 的发布人，评分: {}", UserContext.getCurrentId(), taskId, rating);
        
        Map<String, Object> result = taskRatingService.ratePublisher(taskId, rating, comment);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }
}
