package com.campushelper.service;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskAcceptance;
import com.campushelper.entity.UserProfile;
import com.campushelper.mapper.TaskAcceptanceMapper;
import com.campushelper.mapper.UserProfileMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 任务完成与结算服务
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TaskCompletionService {

    private final TaskAcceptanceMapper taskAcceptanceMapper;
    private final UserProfileMapper userProfileMapper;
    private final com.campushelper.mapper.TaskAccepterMapper taskAccepterMapper;

    /**
     * 接单人接受任务
     * @param taskId 任务ID
     * @return 操作结果
     */
    @Transactional
    public Map<String, Object> acceptTask(Long taskId) {
        String accepterStuId = UserContext.getCurrentId();
        Map<String, Object> result = new HashMap<>();
        
        try {
            // 1. 查询任务是否存在
            Task task = getTaskById(taskId);
            if (task == null) {
                result.put("success", false);
                result.put("message", "任务不存在");
                return result;
            }
            
            // 2. 检查任务是否已被接单
            TaskAcceptance existingAcceptance = taskAcceptanceMapper.getActiveAcceptanceByTaskId(taskId);
            if (existingAcceptance != null) {
                result.put("success", false);
                result.put("message", "该任务已被接单");
                return result;
            }
            
            // 3. 不能接自己发布的任务
            if (task.getPublisherStuId().equals(accepterStuId)) {
                result.put("success", false);
                result.put("message", "不能接自己发布的任务");
                return result;
            }
            
            // 4. 创建接单记录
            TaskAcceptance acceptance = new TaskAcceptance();
            acceptance.setTaskId(taskId);
            acceptance.setAccepterStuId(accepterStuId);
            acceptance.setStatus(0); // 0-已接单
            acceptance.setAcceptedAt(LocalDateTime.now());
            
            taskAcceptanceMapper.insert(acceptance);
            
            // 5. 更新任务的接单人信息和状态
            taskAcceptanceMapper.updateTaskAccepter(taskId, accepterStuId);
            taskAcceptanceMapper.updateTaskCompletionStatus(taskId, 1); // 1-已接单
            
            result.put("success", true);
            result.put("message", "接单成功");
            
            log.info("用户 {} 成功接单，任务ID: {}", accepterStuId, taskId);
            
        } catch (Exception e) {
            log.error("接单失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * 获取用户登录时需要提醒的任务信息
     * @param stuId 用户学号
     * @return 包含待确认任务和进行中任务的信息
     */
    public Map<String, Object> getLoginReminders(String stuId) {
        Map<String, Object> result = new HashMap<>();
        
        // 1. 查询作为发布人，有待确认完成的任务
        List<Task> pendingConfirmTasks = taskAcceptanceMapper.getTasksPendingConfirmation(stuId);
        result.put("pendingConfirmTasks", pendingConfirmTasks);
        result.put("hasPendingConfirm", !pendingConfirmTasks.isEmpty());
        
        // 2. 查询作为接单人，有进行中的任务
        List<Task> acceptedTasks = taskAcceptanceMapper.getAcceptedTasksNotCompleted(stuId);
        result.put("acceptedTasks", acceptedTasks);
        result.put("hasAcceptedTasks", !acceptedTasks.isEmpty());
        
        log.info("用户 {} 登录提醒: 待确认任务 {} 个, 进行中任务 {} 个", 
                stuId, pendingConfirmTasks.size(), acceptedTasks.size());
        
        return result;
    }

    /**
     * 获取用户的待办列表（包含所有类型的待办）
     * @param stuId 用户学号
     * @return 包含四类待办：待确认/进行中/待评价(发布)/待评价(接受)
     */
    public Map<String, Object> getTodoList(String stuId) {
        Map<String, Object> result = new HashMap<>();
        
        // 1. 待确认：作为发布人，有待确认完成的任务 (acceptance status = 1)
        List<Task> pendingConfirmTasks = taskAcceptanceMapper.getTasksPendingConfirmation(stuId);
        result.put("pendingConfirm", pendingConfirmTasks);
        
        // 2. 进行中：作为接单人，已接单但未完成的任务 (acceptance status = 0 or 1)
        List<Task> inProgressTasks = taskAcceptanceMapper.getAcceptedTasksNotCompleted(stuId);
        result.put("inProgress", inProgressTasks);
        
        // 3. 待评价(发布)：作为发布人，已完成但尚未评价的任务 (completion_status = 3)
        List<Task> pendingRateAsPublisher = taskAcceptanceMapper.getTasksPendingRatingAsPublisher(stuId);
        result.put("pendingRateAsPublisher", pendingRateAsPublisher);
        
        // 4. 待评价(接受)：作为接单人，已完成但尚未评价发布人的任务 (completion_status = 3 or 4)
        List<Task> pendingRateAsAccepter = taskAcceptanceMapper.getTasksPendingRatingAsAccepter(stuId);
        result.put("pendingRateAsAccepter", pendingRateAsAccepter);
        
        log.info("用户 {} 待办列表: 待确认 {} 个, 进行中 {} 个, 待评价(发布) {} 个, 待评价(接受) {} 个",
                stuId, pendingConfirmTasks.size(), inProgressTasks.size(), 
                pendingRateAsPublisher.size(), pendingRateAsAccepter.size());
        
        return result;
    }

    /**
     * 确认任务完成并触发结算
     * @param taskId 任务ID
     * @return 结算结果
     */
    @Transactional
    public Map<String, Object> confirmTaskCompletion(Long taskId) {
        String publisherStuId = UserContext.getCurrentId();
        Map<String, Object> result = new HashMap<>();
        
        try {
            // 1. 查询任务的接单记录
            var acceptance = taskAcceptanceMapper.getActiveAcceptanceByTaskId(taskId);
            if (acceptance == null) {
                result.put("success", false);
                result.put("message", "该任务没有被接单或已完成");
                return result;
            }
            
            // 2. 验证是否是任务发布人
            Task task = getTaskById(taskId);
            if (task == null || !task.getPublisherStuId().equals(publisherStuId)) {
                result.put("success", false);
                result.put("message", "无权操作此任务");
                return result;
            }
            
            // 3. 检查状态是否为待确认
            if (acceptance.getStatus() != 1) {
                result.put("success", false);
                result.put("message", "任务状态不正确");
                return result;
            }
            
            String accepterStuId = acceptance.getAccepterStuId();
            
            // 4. 更新接单状态为已完成
            taskAcceptanceMapper.updateStatusToCompleted(taskId, accepterStuId);
            
            // 5. 更新任务完成状态
            taskAcceptanceMapper.updateTaskCompletionStatus(taskId, 3);
            
            // 6. 计算积分并更新接单人信息
            int scoreEarned = calculateScore(task);
            updateUserProfileAfterCompletion(accepterStuId, scoreEarned);
            
            result.put("success", true);
            result.put("message", "任务完成确认成功");
            result.put("scoreEarned", scoreEarned);
            result.put("accepterStuId", accepterStuId);
            
            log.info("任务 {} 完成确认，接单人 {} 获得 {} 积分", taskId, accepterStuId, scoreEarned);
            
        } catch (Exception e) {
            log.error("确认任务完成失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * 接单人标记任务为待确认完成
     * @param taskId 任务ID
     * @return 操作结果
     */
    @Transactional
    public Map<String, Object> markTaskAsPendingConfirm(Long taskId) {
        String accepterStuId = UserContext.getCurrentId();
        Map<String, Object> result = new HashMap<>();
        
        try {
            // 1. 查询接单记录
            var acceptance = taskAcceptanceMapper.getByTaskIdAndAccepter(taskId, accepterStuId);
            if (acceptance == null) {
                result.put("success", false);
                result.put("message", "您没有接这个任务");
                return result;
            }
            
            // 2. 检查状态是否为已接单（0）
            if (acceptance.getStatus() != 0) {
                result.put("success", false);
                result.put("message", "任务状态不正确");
                return result;
            }
            
            // 3. 更新状态为待确认
            taskAcceptanceMapper.updateStatusToPendingConfirm(taskId, accepterStuId);
            taskAcceptanceMapper.updateTaskCompletionStatus(taskId, 2);
            
            result.put("success", true);
            result.put("message", "已标记为待确认，等待发布人确认");
            
            log.info("接单人 {} 标记任务 {} 为待确认", accepterStuId, taskId);
            
        } catch (Exception e) {
            log.error("标记任务待确认失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * 计算任务完成后的积分
     * 规则：基础分数100 + 报酬 * 0.3 + 紧急？30 : 0
     * @param task 任务对象
     * @return 获得的积分
     */
    private int calculateScore(Task task) {
        int baseScore = 100;
        
        // 解析报酬（假设price是字符串，可能包含￥符号）
        BigDecimal reward = BigDecimal.ZERO;
        try {
            String priceStr = task.getPrice().replace("￥", "").replace("¥", "").trim();
            reward = new BigDecimal(priceStr);
        } catch (Exception e) {
            log.warn("解析任务报酬失败: {}", task.getPrice());
        }
        
        // 计算报酬积分（报酬 * 0.3）
        int rewardScore = reward.multiply(new BigDecimal("0.3")).intValue();
        
        // 紧急任务额外加30分
        int urgentScore = (task.getIsUrgent() != null && task.getIsUrgent() == 1) ? 30 : 0;
        
        int totalScore = baseScore + rewardScore + urgentScore;
        
        log.info("任务积分计算: 基础{} + 报酬{} + 紧急{} = {}", 
                baseScore, rewardScore, urgentScore, totalScore);
        
        return totalScore;
    }

    /**
     * 更新接单人完成后的用户资料
     * @param accepterStuId 接单人学号
     * @param scoreEarned 获得的积分
     */
    private void updateUserProfileAfterCompletion(String accepterStuId, int scoreEarned) {
        // 查询用户资料
        UserProfile profile = userProfileMapper.getByStuId(accepterStuId);
        
        if (profile != null) {
            // 更新积分和完成任务数
            int currentScore = profile.getScore() != null ? profile.getScore() : 0;
            int currentTasks = profile.getTasksCompleted() != null ? profile.getTasksCompleted() : 0;
            
            profile.setScore(currentScore + scoreEarned);
            profile.setTasksCompleted(currentTasks + 1);
            
            // 使用新方法更新积分和任务数
            userProfileMapper.updateScoreAndTasks(profile);
            
            log.info("用户 {} 资料更新: 积分 {} -> {}, 完成任务 {} -> {}", 
                    accepterStuId, currentScore, profile.getScore(), 
                    currentTasks, profile.getTasksCompleted());
        } else {
            log.warn("用户 {} 的资料不存在，无法更新", accepterStuId);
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
