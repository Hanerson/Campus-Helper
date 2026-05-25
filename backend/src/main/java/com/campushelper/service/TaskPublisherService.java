package com.campushelper.service;

import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskPublisherMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskPublisherService {

    private final TaskPublisherMapper taskPublisherMapper;

    /**
     * 发布任务
     */
    @Transactional
    public Task publishTask(Task task) {
        taskPublisherMapper.insertTask(task);
        log.info("任务发布成功，任务ID: {}", task.getId());
        return task;
    }

    /**
     * 根据ID查询任务详情
     */
    public Task getTaskById(Long id) {
        return taskPublisherMapper.getById(id);
    }

    /**
     * 分页查询当前用户发布的任务
     * @param publisherStuId 发布人学号
     * @param pageNum 页码（从1开始）
     * @param pageSize 每页数量
     * @return 包含任务列表和总数的Map
     */
    public Map<String, Object> getMyTasks(String publisherStuId, int pageNum, int pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Task> tasks = taskPublisherMapper.getTasksByPublisher(publisherStuId, offset, pageSize);
        int total = taskPublisherMapper.countTasksByPublisher(publisherStuId);

        Map<String, Object> result = new HashMap<>();
        result.put("list", tasks);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);

        return result;
    }

    /**
     * 更新任务（只能更新自己的任务）
     */
    @Transactional
    public void updateTask(Task task, String publisherStuId) {
        // 确保只能更新自己的任务
        task.setPublisherStuId(publisherStuId);
        int rows = taskPublisherMapper.updateTask(task);
        
        if (rows == 0) {
            throw new RuntimeException("任务不存在或无权修改");
        }
        
        log.info("任务更新成功，任务ID: {}", task.getId());
    }

    /**
     * 删除任务（只能删除自己的任务）
     */
    @Transactional
    public void deleteTask(Long id, String publisherStuId) {
        int rows = taskPublisherMapper.deleteTask(id, publisherStuId);
        
        if (rows == 0) {
            throw new RuntimeException("任务不存在或无权删除");
        }
        
        log.info("任务删除成功，任务ID: {}", id);
    }

    /**
     * 定时任务：每15分钟自动下架过期任务
     * cron表达式：0 0/15 * * * ? 表示每15分钟执行一次
     */
    @Scheduled(cron = "0 0/15 * * * ?")
    @Transactional
    public void autoRemoveExpiredTasks() {
        LocalDateTime now = LocalDateTime.now();
        int count = taskPublisherMapper.deleteExpiredTasks(now);
        
        if (count > 0) {
            log.info("自动下架过期任务，共删除 {} 个任务", count);
        }
    }
}
