package com.campushelper.service;

import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskCategory;
import com.campushelper.mapper.TaskPublisherMapper;
import com.campushelper.storage.FileStorageService;
import com.campushelper.storage.ImageOwnershipValidator;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class TaskPublisherServiceTest {

    private TaskPublisherService newService(TaskPublisherMapper mapper, FileStorageService fileStorageService) {
        return new TaskPublisherService(
                mapper,
                mock(TaskLifecycleService.class),
                mock(TaskQueryService.class),
                fileStorageService,
                new ImageOwnershipValidator());
    }

    @Test
    void publishTaskRejectsForeignImageBeforeInsert() {
        TaskPublisherMapper mapper = mock(TaskPublisherMapper.class);
        TaskPublisherService service = newService(mapper, mock(FileStorageService.class));

        Task task = new Task();
        task.setTitle("任务");
        task.setPublisherStuId("241250001");
        task.setCategory(TaskCategory.EXPRESS.label());
        task.setImages("[\"/media/tasks/999/x.png\"]");

        assertThrows(IllegalArgumentException.class, () -> service.publishTask(task));
        verify(mapper, never()).insertTask(any());
    }

    @Test
    void publishTaskRejectsMissingEndTime() {
        TaskPublisherMapper mapper = mock(TaskPublisherMapper.class);
        TaskPublisherService service = newService(mapper, mock(FileStorageService.class));

        Task task = new Task();
        task.setTitle("没有截止时间的任务");
        task.setPublisherStuId("241250001");
        task.setCategory(TaskCategory.EXPRESS.label());
        task.setImages(null);
        task.setEndTime(null);

        assertThrows(IllegalArgumentException.class, () -> service.publishTask(task));
        verify(mapper, never()).insertTask(any());
    }

    @Test
    void updateTaskRejectsAcceptedTaskBeforeUpdateOrImageCleanup() {
        TaskPublisherMapper mapper = mock(TaskPublisherMapper.class);
        FileStorageService fileStorageService = mock(FileStorageService.class);
        TaskPublisherService service = newService(mapper, fileStorageService);

        Task oldTask = new Task();
        oldTask.setId(1L);
        oldTask.setPublisherStuId("241250001");
        oldTask.setCompletionStatus(1);
        oldTask.setImages("[\"/media/tasks/241250001/old.png\"]");
        when(mapper.getById(1L)).thenReturn(oldTask);

        Task update = new Task();
        update.setId(1L);
        update.setPublisherStuId("241250001");
        update.setCategory(TaskCategory.EXPRESS.label());
        update.setImages(null);
        update.setEndTime(LocalDateTime.now().plusDays(1));

        assertThrows(TaskConflictException.class, () -> service.updateTask(update, "241250001"));
        verify(mapper, never()).updateTask(any());
        verify(fileStorageService, never()).delete(anyString());
    }
}
