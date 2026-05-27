package com.campushelper.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * 通知实体类
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    private Long id;
    private String receiverStuId;      // 接收人学号
    private String senderStuId;        // 发送人学号（可选）
    private String type;               // 通知类型: RATING_RECEIVED, TASK_COMPLETED等
    private String title;              // 通知标题
    private String content;            // 通知内容
    private Long relatedId;            // 关联ID（如任务ID、评价ID等）
    private Boolean isRead;            // 是否已读
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime createdAt;
}
