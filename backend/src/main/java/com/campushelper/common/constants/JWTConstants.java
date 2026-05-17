package com.campushelper.common.constants;

import lombok.Data;
import org.springframework.stereotype.Component;

@Data
@Component
public class JWTConstants {
    private final String ADMIN_SE_KEY = "hanerson_hanson";

    private final int TTL = 1800000;

    private final String USER_ID = "user_id";
}
