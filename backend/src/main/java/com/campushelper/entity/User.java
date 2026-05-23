package com.campushelper.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.apache.ibatis.annotations.Param;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private String stuID;
    private String email;
    private String password;
    private String role;
}
