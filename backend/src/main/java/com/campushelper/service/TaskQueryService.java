package com.campushelper.service;

import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskAccepterMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskQueryService {

    private final TaskAccepterMapper taskAccepterMapper;
    private final TaskDetailReader detailReader;

    @Cacheable(cacheNames = "taskList", key = "#pageNum + ':' + #pageSize")
    public Map<String, Object> getAvailableTasks(int pageNum, int pageSize) {
        return page(taskAccepterMapper.getAvailableTasks((pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countAvailableTasks(), pageNum, pageSize);
    }

    @Cacheable(cacheNames = "taskCategory", key = "#category + ':' + #pageNum + ':' + #pageSize")
    public Map<String, Object> getTasksByCategory(String category, int pageNum, int pageSize) {
        return page(taskAccepterMapper.getTasksByCategory(category, (pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countTasksByCategory(category), pageNum, pageSize);
    }

    @Cacheable(cacheNames = "taskSearch", key = "#keyword + ':' + #pageNum + ':' + #pageSize")
    public Map<String, Object> searchTasks(String keyword, int pageNum, int pageSize) {
        return page(taskAccepterMapper.searchTasks(keyword, (pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countSearchResults(keyword), pageNum, pageSize);
    }

    public Map<String, Object> getUrgentTasks(int pageNum, int pageSize) {
        return page(taskAccepterMapper.getUrgentTasks((pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countUrgentTasks(), pageNum, pageSize);
    }

    /**
     * 根据ID查询任务详情（包含已下架任务，不做可见性处理）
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

    public Task getDetail(Long id, String viewerStuId) {
        Task cached = detailReader.getPublicDetail(id);
        if (cached == null) {
            // 已下架任务对发布人仍可见，其他查看者一律不可见
            Task hidden = taskAccepterMapper.getById(id);
            if (hidden == null || viewerStuId == null
                    || !viewerStuId.equals(hidden.getPublisherStuId())) {
                return null;
            }
            cached = hidden;
        }
        Task task = new Task();
        org.springframework.beans.BeanUtils.copyProperties(cached, task);
        boolean isPublisher = viewerStuId != null && viewerStuId.equals(task.getPublisherStuId());
        boolean isAccepter = viewerStuId != null && viewerStuId.equals(task.getAccepterStuId());
        task.setViewerRelation(isPublisher ? "publisher" : isAccepter ? "accepter" : "stranger");
        if (!isPublisher && !isAccepter) {
            task.setContactInfo(null);
        }
        return task;
    }

    @CacheEvict(cacheNames = {"taskList", "taskCategory", "taskSearch", "taskDetail"}, allEntries = true)
    public void evictTaskCaches() {
        log.debug("任务缓存已失效");
    }

    private Map<String, Object> page(List<Task> list, int total, int pageNum, int pageSize) {
        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);
        return result;
    }
}
