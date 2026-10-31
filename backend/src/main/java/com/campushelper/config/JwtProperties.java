package com.campushelper.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "campushelper.jwt")
@Data
public class JwtProperties {

    /**
     * 管理端/用户端生成JWT令牌相关配置
     */
    private String adminSecretKey; // 密钥
    private long adminTtl;         // 过期时间（毫秒）
    private String adminTokenName; // 前端传过来的Header名字，比如 "Authorization"

    @jakarta.annotation.PostConstruct
    void validate() {
        if (adminSecretKey == null || adminSecretKey.isBlank()) {
            throw new IllegalStateException("缺少 JWT_SECRET_KEY 环境变量，无法启动");
        }
    }
}