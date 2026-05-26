package com.campushelper.controller;

import com.campushelper.entity.Result;
import com.campushelper.entity.Task;
import com.campushelper.service.TaskAccepterService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/task/accepter")
@RequiredArgsConstructor
@Slf4j
public class TaskAccepterController {

    private final TaskAccepterService taskAccepterService;
    private final com.campushelper.service.TaskCompletionService taskCompletionService;

    /**
     * 分页查询所有可用任务
     */
    @GetMapping("/list")
    public Result<Map<String, Object>> getTaskList(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        log.info("查询任务列表，页码: {}, 每页数量: {}", pageNum, pageSize);
        Map<String, Object> result = taskAccepterService.getAvailableTasks(pageNum, pageSize);
        return Result.success(result);
    }

    /**
     * 查询任务详情
     */
    @GetMapping("/{id}")
    public Result<Task> getTaskDetail(@PathVariable Long id) {
        log.info("查询任务详情，任务ID: {}", id);
        Task task = taskAccepterService.getTaskById(id);
        
        if (task == null) {
            return Result.error("任务不存在或已过期");
        }
        
        return Result.success(task);
    }

    /**
     * 分页查询加急任务
     */
    @GetMapping("/urgent")
    public Result<Map<String, Object>> getUrgentTasks(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        log.info("查询加急任务，页码: {}, 每页数量: {}", pageNum, pageSize);
        Map<String, Object> result = taskAccepterService.getUrgentTasks(pageNum, pageSize);
        return Result.success(result);
    }

    /**
     * 根据分类查询任务
     */
    @GetMapping("/category/{category}")
    public Result<Map<String, Object>> getTasksByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        log.info("查询分类任务: {}, 页码: {}, 每页数量: {}", category, pageNum, pageSize);
        Map<String, Object> result = taskAccepterService.getTasksByCategory(category, pageNum, pageSize);
        return Result.success(result);
    }

    /**
     * 搜索任务
     */
    @GetMapping("/search")
    public Result<Map<String, Object>> searchTasks(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        if (keyword == null || keyword.trim().isEmpty()) {
            return Result.error("搜索关键词不能为空");
        }
        
        log.info("搜索任务: {}, 页码: {}, 每页数量: {}", keyword, pageNum, pageSize);
        Map<String, Object> result = taskAccepterService.searchTasks(keyword.trim(), pageNum, pageSize);
        return Result.success(result);
    }

    /**
     * 接受任务（接单）
     */
    @PostMapping("/accept-task/{taskId}")
    public Result<Map<String, Object>> acceptTask(@PathVariable Long taskId) {
        log.info("用户尝试接单，任务ID: {}", taskId);
        
        Map<String, Object> result = taskCompletionService.acceptTask(taskId);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }
}
