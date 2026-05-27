package com.campushelper.service;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskAcceptance;
import com.campushelper.entity.TaskRating;
import com.campushelper.entity.UserProfile;
import com.campushelper.mapper.TaskAcceptanceMapper;
import com.campushelper.mapper.TaskAccepterMapper;
import com.campushelper.mapper.TaskRatingMapper;
import com.campushelper.mapper.UserProfileMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 任务评价服务
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TaskRatingService {

    private final TaskRatingMapper taskRatingMapper;
    private final TaskAcceptanceMapper taskAcceptanceMapper;
    private final UserProfileMapper userProfileMapper;
    private final TaskAccepterMapper taskAccepterMapper;
    private final com.campushelper.service.NotificationService notificationService;

    /**
     * 发布人评价接单人
     * @param taskId 任务ID
     * @param rating 评分(1-10)
     * @param comment 评价内容
     * @return 操作结果
     */
    @Transactional
    public Map<String, Object> rateAccepter(Long taskId, Integer rating, String comment) {
        String publisherStuId = UserContext.getCurrentId();
        Map<String, Object> result = new HashMap<>();

        try {
            // 1. 验证评分范围
            if (rating < 1 || rating > 10) {
                result.put("success", false);
                result.put("message", "评分必须在1-10之间");
                return result;
            }

            // 2. 查询任务和接单记录
            Task task = getTaskById(taskId);
            if (task == null) {
                result.put("success", false);
                result.put("message", "任务不存在");
                return result;
            }

            // 3. 验证是否是发布人
            if (!task.getPublisherStuId().equals(publisherStuId)) {
                result.put("success", false);
                result.put("message", "无权评价此任务");
                return result;
            }

            // 4. 检查任务状态是否为已完成(3)
            if (task.getCompletionStatus() != 3) {
                result.put("success", false);
                result.put("message", "任务尚未完成，无法评价");
                return result;
            }

            // 5. 检查是否已评价
            if (taskRatingMapper.existsByTaskIdAndType(taskId, "publisher")) {
                result.put("success", false);
                result.put("message", "您已经评价过该接单人");
                return result;
            }

            String accepterStuId = task.getAccepterStuId();

            // 6. 创建评价记录
            TaskRating taskRating = new TaskRating();
            taskRating.setTaskId(taskId);
            taskRating.setRatingType("publisher");
            taskRating.setRaterStuId(publisherStuId);
            taskRating.setRateeStuId(accepterStuId);
            taskRating.setRating(rating);
            taskRating.setComment(comment);

            taskRatingMapper.insert(taskRating);

            // 7. 更新task表的completion_status为4(已评价)
            taskAcceptanceMapper.updateTaskCompletionStatus(taskId, 4);

            // 8. 更新task_acceptance表的status为3(已评价)
            taskAcceptanceMapper.updateAcceptanceStatusToRated(taskId, accepterStuId);

            // 9. 计算并更新接单人积分
            int scoreEarned = calculateAccepterScore(task, rating);
            updateUserScore(accepterStuId, scoreEarned);

            // 10. 发送通知给接单人
            notificationService.sendRatingNotification(accepterStuId, publisherStuId, taskId, rating, comment);

            result.put("success", true);
            result.put("message", "评价成功");
            result.put("scoreEarned", scoreEarned);

            log.info("发布人 {} 评价接单人 {}，评分: {}，获得积分: {}", 
                    publisherStuId, accepterStuId, rating, scoreEarned);

        } catch (Exception e) {
            log.error("评价接单人失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }

        return result;
    }

    /**
     * 接单人评价发布人
     * @param taskId 任务ID
     * @param rating 评分(1-10)
     * @param comment 评价内容
     * @return 操作结果
     */
    @Transactional
    public Map<String, Object> ratePublisher(Long taskId, Integer rating, String comment) {
        String accepterStuId = UserContext.getCurrentId();
        Map<String, Object> result = new HashMap<>();

        try {
            // 1. 验证评分范围
            if (rating < 1 || rating > 10) {
                result.put("success", false);
                result.put("message", "评分必须在1-10之间");
                return result;
            }

            // 2. 查询任务和接单记录
            Task task = getTaskById(taskId);
            if (task == null) {
                result.put("success", false);
                result.put("message", "任务不存在");
                return result;
            }

            // 3. 验证是否是接单人
            if (!task.getAccepterStuId().equals(accepterStuId)) {
                result.put("success", false);
                result.put("message", "无权评价此任务");
                return result;
            }

            // 4. 检查任务状态是否为已完成(3)或已评价(4)
            if (task.getCompletionStatus() != 3 && task.getCompletionStatus() != 4) {
                result.put("success", false);
                result.put("message", "任务尚未完成，无法评价");
                return result;
            }

            // 5. 检查是否已评价
            if (taskRatingMapper.existsByTaskIdAndType(taskId, "accepter")) {
                result.put("success", false);
                result.put("message", "您已经评价过该发布人");
                return result;
            }

            String publisherStuId = task.getPublisherStuId();

            // 6. 创建评价记录
            TaskRating taskRating = new TaskRating();
            taskRating.setTaskId(taskId);
            taskRating.setRatingType("accepter");
            taskRating.setRaterStuId(accepterStuId);
            taskRating.setRateeStuId(publisherStuId);
            taskRating.setRating(rating);
            taskRating.setComment(comment);

            taskRatingMapper.insert(taskRating);

            // 7. 如果评分>=7，增加发布人30积分
            if (rating >= 7) {
                updateUserScore(publisherStuId, 30);
                log.info("接单人 {} 评价发布人 {} 评分: {}，发布人获得30积分", 
                        accepterStuId, publisherStuId, rating);
            } else {
                log.info("接单人 {} 评价发布人 {} 评分: {}，评分低于7，不增加积分", 
                        accepterStuId, publisherStuId, rating);
            }

            // 8. 发送通知给发布人
            notificationService.sendRatingNotification(publisherStuId, accepterStuId, taskId, rating, comment);

            result.put("success", true);
            result.put("message", "评价成功");

        } catch (Exception e) {
            log.error("评价发布人失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }

        return result;
    }

    /**
     * 计算接单人获得的积分
     * 公式: (任务报酬 * 5 + 是否紧急?30:0) * (rating - 5) * 10%
     * @param task 任务对象
     * @param rating 评分
     * @return 获得的积分
     */
    private int calculateAccepterScore(Task task, Integer rating) {
        // 解析报酬
        BigDecimal reward = BigDecimal.ZERO;
        try {
            String priceStr = task.getPrice().replace("￥", "").replace("¥", "").trim();
            reward = new BigDecimal(priceStr);
        } catch (Exception e) {
            log.warn("解析任务报酬失败: {}", task.getPrice());
        }

        // 计算基础部分: 任务报酬 * 5 + 是否紧急?30:0
        BigDecimal baseScore = reward.multiply(new BigDecimal("5"));
        if (task.getIsUrgent() != null && task.getIsUrgent() == 1) {
            baseScore = baseScore.add(new BigDecimal("30"));
        }

        // 最终积分: (任务报酬 * 5 + 是否紧急?30:0) * (rating - 5) * 10%
        BigDecimal finalScore = baseScore
                .multiply(new BigDecimal(rating - 5))
                .multiply(new BigDecimal("0.1"));

        return finalScore.intValue();
    }

    /**
     * 更新用户积分
     * @param stuId 学号
     * @param scoreToAdd 增加的积分
     */
    private void updateUserScore(String stuId, int scoreToAdd) {
        UserProfile profile = userProfileMapper.getByStuId(stuId);
        
        if (profile != null) {
            int currentScore = profile.getScore() != null ? profile.getScore() : 0;
            profile.setScore(currentScore + scoreToAdd);
            userProfileMapper.updateScoreAndTasks(profile);
            
            log.info("用户 {} 积分更新: {} -> {}", stuId, currentScore, profile.getScore());
        } else {
            log.warn("用户 {} 的资料不存在，无法更新积分", stuId);
        }
    }

    /**
     * 根据ID获取任务
     * @param taskId 任务ID
     * @return 任务对象
     */
    private Task getTaskById(Long taskId) {
        return taskAccepterMapper.getById(taskId);
    }
}
