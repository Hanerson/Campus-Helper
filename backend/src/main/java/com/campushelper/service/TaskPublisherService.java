package com.campushelper.service;

import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.domain.task.exception.TaskNotFoundException;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskCategory;
import com.campushelper.mapper.TaskPublisherMapper;
import com.campushelper.storage.FileStorageService;
import com.campushelper.storage.ImageOwnershipValidator;
import com.campushelper.storage.MediaUrls;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskPublisherService {

    private final TaskPublisherMapper taskPublisherMapper;
    private final TaskLifecycleService lifecycleService;
    private final TaskQueryService taskQueryService;
    private final FileStorageService fileStorageService;
    private final ImageOwnershipValidator imageOwnershipValidator;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * 发布任务
     */
    @Transactional
    public Task publishTask(Task task) {
        if (!TaskCategory.isValid(task.getCategory())) {
            throw new IllegalArgumentException("请选择有效的任务分类");
        }
        // 只允许认领自己上传的图片地址
        imageOwnershipValidator.validate(task.getImages(), task.getPublisherStuId());
        // 任务大厅按 end_time 过滤，缺少截止时间的任务永远不会展示
        if (task.getEndTime() == null) {
            throw new IllegalArgumentException("请选择截止时间");
        }
        taskPublisherMapper.insertTask(task);
        log.info("任务发布成功，任务ID: {}", task.getId());
        evictTaskCachesAfterCommit();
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
        // 获取旧任务信息，用于对比图片变化
        Task oldTask = taskPublisherMapper.getById(task.getId());
        if (oldTask == null) {
            throw new TaskNotFoundException(task.getId());
        }

        // 验证权限
        if (!publisherStuId.equals(oldTask.getPublisherStuId())) {
            throw new PermissionDeniedException("只能操作自己发布的任务");
        }

        // 只有待接单状态的任务允许修改，避免改动已接单任务的历史与奖励规则
        if (!Integer.valueOf(0).equals(oldTask.getCompletionStatus())) {
            throw new TaskConflictException("任务已被接单，无法修改");
        }

        if (!TaskCategory.isValid(task.getCategory())) {
            throw new IllegalArgumentException("请选择有效的任务分类");
        }

        // 只允许认领自己上传的图片地址
        imageOwnershipValidator.validate(task.getImages(), publisherStuId);

        // 任务大厅按 end_time 过滤，缺少截止时间的任务永远不会展示
        if (task.getEndTime() == null) {
            throw new IllegalArgumentException("请选择截止时间");
        }

        // 处理图片变更：删除被移除的旧图片
        handleImageChanges(oldTask.getImages(), task.getImages(), publisherStuId);

        // 确保只能更新自己的任务
        task.setPublisherStuId(publisherStuId);
        int rows = taskPublisherMapper.updateTask(task);

        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
        
        log.info("任务更新成功，任务ID: {}", task.getId());
        evictTaskCachesAfterCommit();
    }

    /**
     * 撤销任务（只能撤销自己发布的任务）
     */
    public void deleteTask(Long id, String publisherStuId) {
        lifecycleService.cancel(id, publisherStuId);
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
            evictTaskCachesAfterCommit();
        }
    }

    /**
     * 事务提交后再清理任务缓存，避免并发读把提交前的数据重新写入缓存
     */
    private void evictTaskCachesAfterCommit() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    taskQueryService.evictTaskCaches();
                }
            });
        } else {
            taskQueryService.evictTaskCaches();
        }
    }

    /**
     * 处理图片变更：对比新旧图片列表，删除被移除的图片。
     * 只有当前用户自己上传的图片才会被删除，其他地址（含种子资源）静默跳过。
     *
     * @param oldImagesJson 旧图片JSON字符串
     * @param newImagesJson 新图片JSON字符串
     * @param ownerStuId    当前操作者学号
     */
    private void handleImageChanges(String oldImagesJson, String newImagesJson, String ownerStuId) {
        try {
            // 解析旧图片列表
            List<String> oldImages = parseImagesJson(oldImagesJson);
            // 解析新图片列表
            List<String> newImages = parseImagesJson(newImagesJson);

            // 找出被移除的图片（在旧列表中但不在新列表中）
            for (String oldImage : oldImages) {
                if (!newImages.contains(oldImage)) {
                    if (MediaUrls.isOwnedBy(oldImage, "tasks", ownerStuId)) {
                        // 只删除当前用户自己上传的图片
                        fileStorageService.delete(oldImage);
                        log.info("已删除存储中的图片: {}", oldImage);
                    } else {
                        log.debug("跳过非本人上传的图片: {}", oldImage);
                    }
                }
            }
        } catch (Exception e) {
            log.error("处理图片变更失败", e);
            // 不抛出异常，避免影响任务更新流程
        }
    }

    /**
     * 解析图片JSON字符串为列表
     * @param imagesJson JSON字符串
     * @return 图片URL列表
     */
    private List<String> parseImagesJson(String imagesJson) {
        if (imagesJson == null || imagesJson.trim().isEmpty()) {
            return List.of();
        }
        
        try {
            return objectMapper.readValue(imagesJson, new TypeReference<>() {
            });
        } catch (Exception e) {
            log.error("解析图片JSON失败: {}", imagesJson, e);
            return List.of();
        }
    }
}
