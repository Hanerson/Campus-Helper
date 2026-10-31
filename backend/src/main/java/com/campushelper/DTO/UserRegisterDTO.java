package com.campushelper.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserRegisterDTO {
    @NotBlank(message = "学号不能为空")
    @Pattern(regexp = "^[0-9]+$", message = "学号必须为数字")
    private String stuID;

    @NotBlank(message = "密码不能为空")
    @Size(min = 8, max = 32, message = "密码长度需为 8-32 位")
    @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).{8,32}$", message = "密码需 8-32 位且同时包含字母和数字")
    private String password;

    @NotBlank(message = "邮箱不能为空")
    @Pattern(regexp = "^[\\w.+-]+@(smail\\.)?nju\\.edu\\.cn$", message = "请使用南京大学邮箱注册")
    private String email;
}
