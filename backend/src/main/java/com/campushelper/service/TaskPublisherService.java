package com.campushelper.service;

import com.campushelper.common.utils.AliyunOssUtil;
import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskPublisherMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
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
    private final AliyunOssUtil aliyunOssUtil;
    private final ObjectMapper objectMapper = new ObjectMapper();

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
        // 获取旧任务信息，用于对比图片变化
        Task oldTask = taskPublisherMapper.getById(task.getId());
        if (oldTask == null) {
            throw new RuntimeException("任务不存在");
        }
        
        // 验证权限
        if (!publisherStuId.equals(oldTask.getPublisherStuId())) {
            throw new RuntimeException("无权修改此任务");
        }
        
        // 处理图片变更：删除被移除的旧图片
        handleImageChanges(oldTask.getImages(), task.getImages());
        
        // 确保只能更新自己的任务
        task.setPublisherStuId(publisherStuId);
        int rows = taskPublisherMapper.updateTask(task);
        
        if (rows == 0) {
            throw new RuntimeException("任务更新失败");
        }
        
        log.info("任务更新成功，任务ID: {}", task.getId());
    }

    /**
     * 删除任务（只能删除自己的任务）
     */
    @Transactional
    public void deleteTask(Long id, String publisherStuId) {
        // 先获取任务信息，用于删除OSS图片
        Task task = taskPublisherMapper.getById(id);
        if (task == null) {
            throw new RuntimeException("任务不存在");
        }
        
        // 验证权限
        if (!publisherStuId.equals(task.getPublisherStuId())) {
            throw new RuntimeException("无权删除此任务");
        }
        
        // 删除OSS中的图片
        deleteTaskImages(task.getImages());
        
        // 从数据库删除任务
        int rows = taskPublisherMapper.deleteTask(id, publisherStuId);
        
        if (rows == 0) {
            throw new RuntimeException("任务删除失败");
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

    /**
     * 处理图片变更：对比新旧图片列表，删除被移除的图片
     * @param oldImagesJson 旧图片JSON字符串
     * @param newImagesJson 新图片JSON字符串
     */
    private void handleImageChanges(String oldImagesJson, String newImagesJson) {
        try {
            // 解析旧图片列表
            List<String> oldImages = parseImagesJson(oldImagesJson);
            // 解析新图片列表
            List<String> newImages = parseImagesJson(newImagesJson);
            
            // 找出被移除的图片（在旧列表中但不在新列表中）
            for (String oldImage : oldImages) {
                if (!newImages.contains(oldImage)) {
                    // 删除OSS中的图片
                    aliyunOssUtil.deleteFile(oldImage);
                    log.info("已删除OSS图片: {}", oldImage);
                }
            }
        } catch (Exception e) {
            log.error("处理图片变更失败", e);
            // 不抛出异常，避免影响任务更新流程
        }
    }

    /**
     * 删除任务的所有图片
     * @param imagesJson 图片JSON字符串
     */
    private void deleteTaskImages(String imagesJson) {
        try {
            List<String> images = parseImagesJson(imagesJson);
            for (String imageUrl : images) {
                aliyunOssUtil.deleteFile(imageUrl);
                log.info("已删除OSS图片: {}", imageUrl);
            }
        } catch (Exception e) {
            log.error("删除任务图片失败", e);
            // 不抛出异常，避免影响任务删除流程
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
