package com.campushelper.controller;

import com.campushelper.annotation.RequireRole;
import com.campushelper.common.constants.UserRoleConstants;
import com.campushelper.entity.Result;
import com.campushelper.entity.Task;
import com.campushelper.mapper.StatsMapper;
import com.campushelper.service.StatsService;
import com.campushelper.service.TaskQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 后台管理控制器，仅管理员可访问
 */
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@RequireRole(UserRoleConstants.ADMIN)
public class AdminController {

    private final StatsService statsService;
    private final StatsMapper statsMapper;
    private final TaskQueryService taskQueryService;

    @GetMapping("/stats")
    public Result<Map<String, Object>> stats() {
        return Result.success(statsService.summary());
    }

    @GetMapping("/tasks")
    public Result<Map<String, Object>> tasks(@RequestParam(required = false) Integer status,
                                             @RequestParam(defaultValue = "1") int pageNum,
                                             @RequestParam(defaultValue = "20") int pageSize) {
        List<Task> list = statsMapper.listTasks(status, (pageNum - 1) * pageSize, pageSize);
        return Result.success(Map.of("list", list, "pageNum", pageNum, "pageSize", pageSize));
    }

    @PostMapping("/tasks/{id}/offline")
    public Result<String> offline(@PathVariable Long id) {
        statsMapper.offlineTask(id);
        taskQueryService.evictTaskCaches();
        return Result.success("任务已下架");
    }
}
