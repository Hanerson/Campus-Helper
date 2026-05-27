package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Result;
import com.campushelper.service.TaskCompletionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 任务完成与结算控制器
 */
@RestController
@RequestMapping("/task/completion")
@RequiredArgsConstructor
@Slf4j
public class TaskCompletionController {

    private final TaskCompletionService taskCompletionService;

    /**
     * 获取登录提醒信息
     * @return 包含待确认任务和进行中任务的信息
     */
    @GetMapping("/login-reminders")
    public Result<Map<String, Object>> getLoginReminders() {
        String stuId = UserContext.getCurrentId();
        log.info("获取用户 {} 的登录提醒", stuId);
        
        Map<String, Object> reminders = taskCompletionService.getLoginReminders(stuId);
        return Result.success(reminders);
    }

    /**
     * 发布人确认任务完成
     * @param taskId 任务ID
     * @return 结算结果
     */
    @PostMapping("/confirm/{taskId}")
    public Result<Map<String, Object>> confirmTaskCompletion(@PathVariable Long taskId) {
        log.info("用户确认任务完成，任务ID: {}", taskId);
        
        Map<String, Object> result = taskCompletionService.confirmTaskCompletion(taskId);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    /**
     * 接单人标记任务为待确认
     * @param taskId 任务ID
     * @return 操作结果
     */
    @PostMapping("/mark-completed/{taskId}")
    public Result<Map<String, Object>> markTaskAsPendingConfirm(@PathVariable Long taskId) {
        log.info("接单人标记任务完成，任务ID: {}", taskId);
        
        Map<String, Object> result = taskCompletionService.markTaskAsPendingConfirm(taskId);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    /**
     * 获取用户的待办列表
     * @return 包含四类待办的列表
     */
    @GetMapping("/todo-list")
    public Result<Map<String, Object>> getTodoList() {
        String stuId = UserContext.getCurrentId();
        log.info("获取用户 {} 的待办列表", stuId);
        
        Map<String, Object> todoList = taskCompletionService.getTodoList(stuId);
        return Result.success(todoList);
    }
}
