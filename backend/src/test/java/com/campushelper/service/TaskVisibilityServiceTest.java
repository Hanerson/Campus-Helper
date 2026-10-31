package com.campushelper.service;

import com.campushelper.entity.Task;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TaskVisibilityServiceTest {

    private final TaskVisibilityService visibilityService = new TaskVisibilityService();

    private Task taskOwnedBy(String publisherStuId) {
        Task task = new Task();
        task.setId(1L);
        task.setPublisherStuId(publisherStuId);
        task.setContactInfo("wechat: secret");
        return task;
    }

    @Test
    void masksContactInfoForStrangerButKeepsItForPublisher() {
        // 陌生人看不到联系方式
        Task strangerView = visibilityService.maskTask(taskOwnedBy("241250001"), "241250002");
        assertNull(strangerView.getContactInfo());

        // 发布者本人保留联系方式
        Task publisherView = visibilityService.maskTask(taskOwnedBy("241250001"), "241250001");
        assertEquals("wechat: secret", publisherView.getContactInfo());
    }
}
