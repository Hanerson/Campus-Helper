package com.campushelper.errorlab;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * TracePulse 测试用的拦截器：只拦截 /__error-lab/interceptor，并在 preHandle 抛出异常。
 */
@Component
public class ErrorLabInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        throw new IllegalStateException("error-lab: interceptor preHandle boom");
    }
}
