package com.campushelper.service;

import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskAccepterMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskAccepterService {

    private final TaskAccepterMapper taskAccepterMapper;

    /**
     * 分页查询所有可用任务
     * @param pageNum 页码（从1开始）
     * @param pageSize 每页数量
     * @return 包含任务列表和分页信息的Map
     */
    public Map<String, Object> getAvailableTasks(int pageNum, int pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Task> tasks = taskAccepterMapper.getAvailableTasks(offset, pageSize);
        int total = taskAccepterMapper.countAvailableTasks();

        Map<String, Object> result = new HashMap<>();
        result.put("list", tasks);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);

        log.info("查询可用任务，页码: {}, 每页: {}, 总数: {}", pageNum, pageSize, total);
        return result;
    }

    /**
     * 根据ID查询任务详情
     * @param id 任务ID
     * @return 任务详情
     */
    public Task getTaskById(Long id) {
        Task task = taskAccepterMapper.getById(id);
        
        if (task == null) {
            log.warn("任务不存在，ID: {}", id);
        }
        
        return task;
    }

    /**
     * 分页查询加急任务
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 包含任务列表和分页信息的Map
     */
    public Map<String, Object> getUrgentTasks(int pageNum, int pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Task> tasks = taskAccepterMapper.getUrgentTasks(offset, pageSize);
        int total = taskAccepterMapper.countUrgentTasks();

        Map<String, Object> result = new HashMap<>();
        result.put("list", tasks);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);

        log.info("查询加急任务，页码: {}, 每页: {}, 总数: {}", pageNum, pageSize, total);
        return result;
    }

    /**
     * 根据分类查询任务
     * @param category 分类
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 包含任务列表和分页信息的Map
     */
    public Map<String, Object> getTasksByCategory(String category, int pageNum, int pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Task> tasks = taskAccepterMapper.getTasksByCategory(category, offset, pageSize);
        int total = taskAccepterMapper.countTasksByCategory(category);

        Map<String, Object> result = new HashMap<>();
        result.put("list", tasks);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);

        log.info("查询分类任务: {}, 页码: {}, 总数: {}", category, pageNum, total);
        return result;
    }

    /**
     * 搜索任务
     * @param keyword 搜索关键词
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 包含任务列表和分页信息的Map
     */
    public Map<String, Object> searchTasks(String keyword, int pageNum, int pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Task> tasks = taskAccepterMapper.searchTasks(keyword, offset, pageSize);
        int total = taskAccepterMapper.countSearchResults(keyword);

        Map<String, Object> result = new HashMap<>();
        result.put("list", tasks);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);

        log.info("搜索任务: {}, 页码: {}, 结果数: {}", keyword, pageNum, total);
        return result;
    }
}
