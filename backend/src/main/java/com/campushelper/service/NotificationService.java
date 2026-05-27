package com.campushelper.service;

import com.campushelper.entity.Notification;
import com.campushelper.mapper.NotificationMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 通知服务
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationMapper notificationMapper;

    /**
     * 发送评价通知
     * @param receiverStuId 接收人学号（被评价的人）
     * @param senderStuId 发送人学号（评价的人）
     * @param taskId 任务ID
     * @param rating 评分
     * @param comment 评价内容
     */
    public void sendRatingNotification(String receiverStuId, String senderStuId, Long taskId, Integer rating, String comment) {
        try {
            Notification notification = new Notification();
            notification.setReceiverStuId(receiverStuId);
            notification.setSenderStuId(senderStuId);
            notification.setType("RATING_RECEIVED");
            notification.setTitle("收到新的评价");
            
            // 构建详细的通知内容
            StringBuilder content = new StringBuilder();
            content.append(String.format("您收到了来自 %s 的评价\n", senderStuId));
            content.append(String.format("评分: %d/10\n", rating));
            if (comment != null && !comment.trim().isEmpty()) {
                content.append(String.format("评价内容: %s", comment));
            } else {
                content.append("评价内容: 无");
            }
            
            notification.setContent(content.toString());
            notification.setRelatedId(taskId);
            notification.setIsRead(false);

            notificationMapper.insert(notification);
            log.info("发送评价通知: {} -> {}, 任务ID: {}, 评分: {}", senderStuId, receiverStuId, taskId, rating);
        } catch (Exception e) {
            log.error("发送评价通知失败", e);
        }
    }

    /**
     * 获取用户的未读通知数量
     * @param stuId 用户学号
     * @return 未读数量
     */
    public int getUnreadCount(String stuId) {
        return notificationMapper.getUnreadCount(stuId);
    }

    /**
     * 获取用户的通知列表
     * @param stuId 用户学号
     * @return 通知列表
     */
    public List<Notification> getNotifications(String stuId) {
        return notificationMapper.getByReceiver(stuId);
    }

    /**
     * 标记通知为已读
     * @param notificationId 通知ID
     * @param stuId 用户学号
     * @return 操作结果
     */
    public Map<String, Object> markAsRead(Long notificationId, String stuId) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            int rows = notificationMapper.markAsRead(notificationId, stuId);
            if (rows > 0) {
                result.put("success", true);
                result.put("message", "已标记为已读");
            } else {
                result.put("success", false);
                result.put("message", "通知不存在或无权操作");
            }
        } catch (Exception e) {
            log.error("标记通知已读失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * 标记所有通知为已读
     * @param stuId 用户学号
     * @return 操作结果
     */
    public Map<String, Object> markAllAsRead(String stuId) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            int rows = notificationMapper.markAllAsRead(stuId);
            result.put("success", true);
            result.put("message", "已将所有通知标记为已读");
            result.put("markedCount", rows);
            
            log.info("用户 {} 将所有 {} 条通知标记为已读", stuId, rows);
        } catch (Exception e) {
            log.error("标记所有通知已读失败", e);
            result.put("success", false);
            result.put("message", "系统错误: " + e.getMessage());
        }
        
        return result;
    }
}
