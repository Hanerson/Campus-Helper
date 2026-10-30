package com.campushelper.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {
    private String stuId;       // 对应 stu_id
    private String nickname;
    private String avatarUrl;
    private String campus;
    private String department;
    private String bio;
    private String contactWex;
    private Integer score;
    private Integer tasksCompleted;
    private BigDecimal compositeScore; // 综合得分 = 积分/10*0.3 + 完成单数
}