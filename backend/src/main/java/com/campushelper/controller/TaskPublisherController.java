package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.entity.Result;
import com.campushelper.entity.Task;
import com.campushelper.service.TaskPublisherService;
import com.campushelper.storage.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/task/publisher")
@RequiredArgsConstructor
@Slf4j
public class TaskPublisherController {

    private final TaskPublisherService taskPublisherService;
    private final FileStorageService fileStorageService;

    /**
     * 发布任务
     */
    @PostMapping("/publish")
    public Result<Task> publishTask(@RequestBody Task task) {
        String stuId = UserContext.getCurrentId();
        log.info("用户 {} 发布任务: {}", stuId, task.getTitle());
        
        // 设置发布人
        task.setPublisherStuId(stuId);
        
        Task publishedTask = taskPublisherService.publishTask(task);
        return Result.success(publishedTask);
    }

    /**
     * 查询任务详情
     */
    @GetMapping("/{id}")
    public Result<Task> getTaskDetail(@PathVariable Long id) {
        String stuId = UserContext.getCurrentId();
        log.info("用户 {} 查询自己发布的任务详情，任务ID: {}", stuId, id);
        Task task = taskPublisherService.getTaskById(id);

        if (task == null) {
            return Result.error(404, "任务不存在");
        }
        if (stuId == null || !stuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("无权查看该任务");
        }

        return Result.success(task);
    }

    /**
     * 分页查询我发布的任务
     */
    @GetMapping("/my-tasks")
    public Result<Map<String, Object>> getMyTasks(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        String stuId = UserContext.getCurrentId();
        log.info("用户 {} 查询我的任务列表，页码: {}, 每页数量: {}", stuId, pageNum, pageSize);
        
        Map<String, Object> result = taskPublisherService.getMyTasks(stuId, pageNum, pageSize);
        return Result.success(result);
    }

    /**
     * 更新任务
     */
    @PutMapping("/update/{id}")
    public Result<String> updateTask(@PathVariable Long id, @RequestBody Task task) {
        String stuId = UserContext.getCurrentId();
        log.info("用户 {} 更新任务，任务ID: {}", stuId, id);
        
        // 确保ID一致
        task.setId(id);

        taskPublisherService.updateTask(task, stuId);
        return Result.success("更新成功");
    }

    /**
     * 删除任务
     */
    @DeleteMapping("/delete/{id}")
    public Result<String> deleteTask(@PathVariable Long id) {
        String stuId = UserContext.getCurrentId();
        log.info("用户 {} 删除任务，任务ID: {}", stuId, id);

        taskPublisherService.deleteTask(id, stuId);
        return Result.success("删除成功");
    }

    /**
     * 批量上传任务图片到阿里云OSS
     * @param files 多个图片文件
     * @return 图片URL列表
     */
    @PostMapping("/upload-images")
    public Result<List<String>> uploadTaskImages(@RequestParam("files") MultipartFile[] files) {
        String stuId = UserContext.getCurrentId();
        if (stuId == null || stuId.isBlank()) {
            throw new IllegalArgumentException("请先登录后再上传");
        }
        log.info("用户 {} 上传任务图片，数量: {}", stuId, files.length);

        // 1. 验证文件数组
        if (files == null || files.length == 0) {
            return Result.error("上传文件不能为空");
        }

        // 2. 限制最多上传9张图片
        if (files.length > 9) {
            return Result.error("最多只能上传9张图片");
        }

        List<String> imageUrls = new ArrayList<>();
        int skipped = 0;

        // 3. 逐个上传到文件存储，单个文件失败不影响同批次其他文件
        for (MultipartFile file : files) {
            // 验证文件是否为空
            if (file.isEmpty()) {
                skipped++;
                continue;
            }

            // 验证文件类型（只允许图片）
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                log.warn("跳过非图片文件: {}", file.getOriginalFilename());
                skipped++;
                continue;
            }

            // 验证文件大小（限制5MB）
            if (file.getSize() > 5 * 1024 * 1024) {
                log.warn("跳过超过5MB的文件: {}", file.getOriginalFilename());
                skipped++;
                continue;
            }

            try {
                // 上传到文件存储（按上传者隔离目录）
                String imageUrl = fileStorageService.upload(file, "tasks/" + stuId);
                imageUrls.add(imageUrl);
            } catch (IllegalArgumentException e) {
                // 扩展名等客户端问题：只跳过该文件，保留同批次已成功的上传
                log.warn("已跳过不支持的文件 {}: {}", file.getOriginalFilename(), e.getMessage());
                skipped++;
            } catch (Exception e) {
                log.error("上传图片失败: {}", file.getOriginalFilename(), e);
                skipped++;
                // 继续上传其他图片，不中断整个流程
            }
        }

        // 4. 返回所有成功上传的图片URL
        if (imageUrls.isEmpty()) {
            return Result.error("所有图片上传失败");
        }

        log.info("成功上传 {} 张图片，跳过 {} 张", imageUrls.size(), skipped);
        Result<List<String>> response = Result.success(imageUrls);
        if (skipped > 0) {
            response.setMsg("操作成功，已跳过 " + skipped + " 个不支持的文件");
        }
        return response;
    }
}
