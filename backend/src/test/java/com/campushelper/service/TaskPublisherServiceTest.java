package com.campushelper.service;

import com.campushelper.entity.Task;
import com.campushelper.entity.TaskCategory;
import com.campushelper.mapper.TaskPublisherMapper;
import com.campushelper.storage.FileStorageService;
import com.campushelper.storage.ImageOwnershipValidator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class TaskPublisherServiceTest {

    @Test
    void publishTaskRejectsForeignImageBeforeInsert() {
        TaskPublisherMapper mapper = mock(TaskPublisherMapper.class);
        TaskPublisherService service = new TaskPublisherService(
                mapper,
                mock(TaskLifecycleService.class),
                mock(TaskQueryService.class),
                mock(FileStorageService.class),
                new ImageOwnershipValidator());

        Task task = new Task();
        task.setTitle("任务");
        task.setPublisherStuId("241250001");
        task.setCategory(TaskCategory.EXPRESS.label());
        task.setImages("[\"/media/tasks/999/x.png\"]");

        assertThrows(IllegalArgumentException.class, () -> service.publishTask(task));
        verify(mapper, never()).insertTask(any());
    }
}
