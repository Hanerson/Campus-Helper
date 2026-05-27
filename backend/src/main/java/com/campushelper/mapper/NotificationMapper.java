package com.campushelper.mapper;

import com.campushelper.entity.Notification;
import org.apache.ibatis.annotations.*;

import java.util.List;

/**
 * 通知Mapper接口
 */
@Mapper
public interface NotificationMapper {

    /**
     * 插入通知记录
     * @param notification 通知对象
     * @return 影响行数
     */
    @Insert("INSERT INTO notification (receiver_stu_id, sender_stu_id, type, title, content, related_id, is_read) " +
            "VALUES (#{receiverStuId}, #{senderStuId}, #{type}, #{title}, #{content}, #{relatedId}, #{isRead})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Notification notification);

    /**
     * 查询用户的未读通知数量
     * @param receiverStuId 接收人学号
     * @return 未读数量
     */
    @Select("SELECT COUNT(*) FROM notification WHERE receiver_stu_id = #{receiverStuId} AND is_read = 0")
    int getUnreadCount(@Param("receiverStuId") String receiverStuId);

    /**
     * 查询用户的通知列表（按时间倒序）
     * @param receiverStuId 接收人学号
     * @return 通知列表
     */
    @Select("SELECT * FROM notification WHERE receiver_stu_id = #{receiverStuId} ORDER BY created_at DESC LIMIT 50")
    List<Notification> getByReceiver(@Param("receiverStuId") String receiverStuId);

    /**
     * 标记通知为已读
     * @param notificationId 通知ID
     * @param receiverStuId 接收人学号
     * @return 影响行数
     */
    @Update("UPDATE notification SET is_read = 1 WHERE id = #{notificationId} AND receiver_stu_id = #{receiverStuId}")
    int markAsRead(@Param("notificationId") Long notificationId, @Param("receiverStuId") String receiverStuId);

    /**
     * 标记用户的所有通知为已读
     * @param receiverStuId 接收人学号
     * @return 影响行数
     */
    @Update("UPDATE notification SET is_read = 1 WHERE receiver_stu_id = #{receiverStuId} AND is_read = 0")
    int markAllAsRead(@Param("receiverStuId") String receiverStuId);
}
