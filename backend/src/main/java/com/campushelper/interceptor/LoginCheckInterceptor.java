package com.campushelper.interceptor;

import com.campushelper.common.utils.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
public class LoginCheckInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 1. 获取请求头中的令牌
        String jwt = request.getHeader("Authorization");

        // 2. 判断令牌是否存在
        if (jwt == null || jwt.isEmpty()) {
            log.info("令牌为空，拦截请求");
            response.setStatus(401);
            return false;
        }

        // 3. 解析令牌
        try {
            JwtUtils.parseToken(jwt);
            log.info("令牌有效，放行");
            return true;
        } catch (Exception e) {
            log.info("令牌解析失败，拦截请求");
            response.setStatus(401);
            return false;
        }
    }
}