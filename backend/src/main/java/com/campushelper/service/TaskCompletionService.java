package com.campushelper.service;

import com.campushelper.common.UserContext;
import com.campushelper.domain.task.event.TaskCompletedEvent;
import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskAcceptanceMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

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

    private final TaskLifecycleService lifecycleService;
    private final TaskAcceptanceMapper taskAcceptanceMapper;

    /**
     * 接单人接受任务
     * @param taskId 任务ID
     * @return 操作结果
     */
    public Map<String, Object> acceptTask(Long taskId) {
        String stuId = UserContext.getCurrentId();
        lifecycleService.accept(taskId, stuId);
        return Map.of("success", true, "message", "接单成功");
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
    public Map<String, Object> confirmTaskCompletion(Long taskId) {
        String publisher = UserContext.getCurrentId();
        TaskCompletedEvent event = lifecycleService.confirm(taskId, publisher);
        return Map.of("success", true, "message", "任务完成确认成功",
                "scoreEarned", event.scoreEarned(), "accepterStuId", event.accepterStuId());
    }

    /**
     * 接单人标记任务为待确认完成
     * @param taskId 任务ID
     * @return 操作结果
     */
    public Map<String, Object> markTaskAsPendingConfirm(Long taskId) {
        lifecycleService.markDelivered(taskId, UserContext.getCurrentId());
        return Map.of("success", true, "message", "已标记为待确认，等待发布人确认");
    }

    /**
     * 接单人取消接单
     * @param taskId 任务ID
     */
    public void withdrawTask(Long taskId) {
        lifecycleService.withdraw(taskId, UserContext.getCurrentId());
    }
}
