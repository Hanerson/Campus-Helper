package com.campushelper.interceptor;

import com.campushelper.annotation.RequireRole;
import com.campushelper.common.UserContext;
import com.campushelper.common.constants.JWTConstants;
import com.campushelper.common.constants.UserRoleConstants;
import com.campushelper.common.utils.JwtUtil;
import com.campushelper.config.JwtProperties;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.AnnotationUtils;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.util.Arrays;

@Component
@Slf4j
@RequiredArgsConstructor
public class JwtTokenAdminInterceptor implements HandlerInterceptor {

    private final JwtProperties jwtProperties;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }

        // 从请求头获取 Authorization
        String authHeader = request.getHeader(jwtProperties.getAdminTokenName());

        // 判断是否为空 或 不是以 Bearer 开头
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            UserContext.clear();
            response.setStatus(401);
            return false;
        }

        // 截取真实 token（去掉 "Bearer "）
        String token = authHeader.substring(7);
        
        try {
            Claims claims = JwtUtil.parseJWT(jwtProperties.getAdminSecretKey(), token);

            String stuID = claims.get(JWTConstants.USER_ID).toString();
            log.info("当前用户id：{}", stuID);

            UserContext.setCurrentId(stuID);

            Object role = claims.get("role");
            UserContext.setRole(role == null ? UserRoleConstants.USER : role.toString());

            if (handler instanceof HandlerMethod handlerMethod) {
                RequireRole required = handlerMethod.getMethodAnnotation(RequireRole.class);
                if (required == null) {
                    required = AnnotationUtils.findAnnotation(handlerMethod.getBeanType(), RequireRole.class);
                }
                if (required != null) {
                    boolean allowed = Arrays.asList(required.value()).contains(UserContext.getRole());
                    if (!allowed) {
                        UserContext.clear();
                        response.setStatus(403);
                        return false;
                    }
                }
            }

            return true;

        } catch (Exception ex) {
            log.error("JWT校验失败", ex);
            UserContext.clear();
            response.setStatus(401);
            return false;
        }
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // 清理ThreadLocal，防止内存泄漏
        UserContext.clear();
    }
}