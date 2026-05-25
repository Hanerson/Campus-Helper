package com.campushelper.entity;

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
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
