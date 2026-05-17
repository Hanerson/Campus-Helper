package com.campushelper.VO;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserLoginVO {
    private String stuID;

    private String password;

    private String token;
}
