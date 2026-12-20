package com.campushelper.errorlab;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * TracePulse 测试用：只把 ErrorLabInterceptor 绑定到错误实验室的路径上。
 */
@Configuration
@RequiredArgsConstructor
public class ErrorLabWebConfig implements WebMvcConfigurer {

    private final ErrorLabInterceptor errorLabInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(errorLabInterceptor).addPathPatterns("/__error-lab/interceptor");
    }
}
