package com.campushelper.common.constants;

import lombok.Data;
import org.springframework.stereotype.Component;

@Data
@Component
public class UserRoleConstants {
    public final String ADMIN = "admin";

    public final String USER = "user";
}
