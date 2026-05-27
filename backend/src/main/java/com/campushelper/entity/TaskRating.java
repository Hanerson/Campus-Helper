package com.campushelper.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * 任务评价实体类
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskRating {
    private Long id;
    private Long taskId;
    private String ratingType;      // publisher 或 accepter
    private String raterStuId;      // 评价人学号
    private String rateeStuId;      // 被评价人学号
    private Integer rating;         // 评分(1-10分)
    private String comment;         // 评价内容
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Shanghai")
    private LocalDateTime createdAt;
}
