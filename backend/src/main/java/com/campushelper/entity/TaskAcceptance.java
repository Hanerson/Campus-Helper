package com.campushelper.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 任务接单记录实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskAcceptance {
    private Long id;
    private Long taskId;
    private String accepterStuId;     // 接单人学号
    private Integer status;           // 状态: 0-已接单, 1-待发布人确认完成, 2-已完成, 3-已评价, 4-已取消
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime acceptedAt; // 接单时间
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime completedAt; // 完成时间
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime updatedAt;
}
