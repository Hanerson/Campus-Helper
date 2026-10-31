package com.campushelper.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Task {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String price;
    private Integer isUrgent;       // 0-否，1-是
    private String publisherStuId;  // 发布人学号
    private String category;
    private String contactInfo;
    private String requirementDetail;
    private String images;          // JSON格式存储图片URL列表
    private String accepterStuId;   // 接单人学号
    private Integer completionStatus; // 完成状态: 0-未接单, 1-已接单, 2-待确认, 3-已完成, 4-已评价
    private Integer acceptanceStatus; // 接单记录状态(JOIN查询时映射)
    private Integer version;          // 乐观锁版本号
    private String viewerRelation;    // 当前查看者与任务的关系(publisher/accepter/stranger)，非数据库字段

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime acceptedAt; // 接单时间(JOIN查询时映射)
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime startTime;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime endTime;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime updatedAt;
}
