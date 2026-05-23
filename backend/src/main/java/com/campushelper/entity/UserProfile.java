package com.campushelper.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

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
}