package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Notification;
import com.campushelper.entity.Result;
import com.campushelper.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 通知控制器
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * 获取未读通知数量
     */
    @GetMapping("/unread-count")
    public Result<Map<String, Object>> getUnreadCount() {
        String stuId = UserContext.getCurrentId();
        int count = notificationService.getUnreadCount(stuId);
        
        Map<String, Object> data = new HashMap<>();
        data.put("unreadCount", count);
        
        return Result.success(data);
    }

    /**
     * 获取通知列表
     */
    @GetMapping
    public Result<List<Notification>> getNotifications() {
        String stuId = UserContext.getCurrentId();
        List<Notification> notifications = notificationService.getNotifications(stuId);
        
        return Result.success(notifications);
    }

    /**
     * 标记通知为已读
     */
    @PutMapping("/{id}/read")
    public Result<Map<String, Object>> markAsRead(@PathVariable Long id) {
        String stuId = UserContext.getCurrentId();
        Map<String, Object> result = notificationService.markAsRead(id, stuId);
        
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    /**
     * 标记所有通知为已读
     */
    @PutMapping("/read-all")
    public Result<Map<String, Object>> markAllAsRead() {
        String stuId = UserContext.getCurrentId();
        Map<String, Object> result = notificationService.markAllAsRead(stuId);
        
        return Result.success(result);
    }
}
