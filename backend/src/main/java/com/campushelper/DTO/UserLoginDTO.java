package com.campushelper.DTO;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserLoginDTO {
    @NotBlank(message = "学号不能为空")
    private String stuID;
    
    @NotBlank(message = "密码不能为空")
    private String password;
}
