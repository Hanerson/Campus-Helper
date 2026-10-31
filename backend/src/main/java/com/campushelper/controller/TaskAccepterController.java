package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Result;
import com.campushelper.entity.Task;
import com.campushelper.service.TaskQueryService;
import com.campushelper.service.TaskVisibilityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/task/accepter")
@RequiredArgsConstructor
@Slf4j
public class TaskAccepterController {

    private final TaskQueryService taskQueryService;
    private final TaskVisibilityService taskVisibilityService;
    private final com.campushelper.service.TaskCompletionService taskCompletionService;

    /**
     * 分页查询所有可用任务
     */
    @GetMapping("/list")
    public Result<Map<String, Object>> getTaskList(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        log.info("查询任务列表，页码: {}, 每页数量: {}", pageNum, pageSize);
        Map<String, Object> result = taskQueryService.getAvailableTasks(pageNum, pageSize);
        // 缓存读取之后再脱敏，避免脱敏视图被缓存复用
        result = taskVisibilityService.maskPage(result, UserContext.getCurrentId());
        return Result.success(result);
    }

    /**
     * 查询任务详情
     */
    @GetMapping("/{id}")
    public Result<Task> getTaskDetail(@PathVariable Long id) {
        Task task = taskQueryService.getDetail(id, UserContext.getCurrentId());
        if (task == null) {
            return Result.error(404, "任务不存在或已下架");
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
        Map<String, Object> result = taskQueryService.getUrgentTasks(pageNum, pageSize);
        result = taskVisibilityService.maskPage(result, UserContext.getCurrentId());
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
        Map<String, Object> result = taskQueryService.getTasksByCategory(category, pageNum, pageSize);
        result = taskVisibilityService.maskPage(result, UserContext.getCurrentId());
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
        Map<String, Object> result = taskQueryService.searchTasks(keyword.trim(), pageNum, pageSize);
        result = taskVisibilityService.maskPage(result, UserContext.getCurrentId());
        return Result.success(result);
    }

    /**
     * 接受任务（接单）
     */
    @PostMapping("/accept-task/{taskId}")
    public Result<Map<String, Object>> acceptTask(@PathVariable Long taskId) {
        log.info("用户尝试接单，任务ID: {}", taskId);
        return Result.success(taskCompletionService.acceptTask(taskId));
    }

    /**
     * 取消接单
     */
    @PostMapping("/withdraw/{taskId}")
    public Result<Map<String, Object>> withdrawTask(@PathVariable Long taskId) {
        log.info("用户尝试取消接单，任务ID: {}", taskId);
        taskCompletionService.withdrawTask(taskId);
        return Result.success(Map.of("message", "已取消接单"));
    }
}
