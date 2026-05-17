package com.campushelper.interceptor;

import com.campushelper.common.UserContext;
import com.campushelper.common.constants.JWTConstants;
import com.campushelper.common.utils.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * jwt令牌校验的拦截器
 */
@Component
@Slf4j
public class JwtTokenAdminInterceptor implements HandlerInterceptor {

    @Autowired
    private JWTConstants jwtConstants;

    /**
     * 校验jwt
     */
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        //判断当前拦截到的是Controller的方法还是其他资源
        if (!(handler instanceof HandlerMethod)) {
            //当前拦截到的不是动态方法，直接放行
            return true;
        }

        // 1、从请求头中获取令牌  ✅【修复点1】
        String token = request.getHeader("token");

        // 2、校验令牌
        try {
            log.info("jwt校验:{}", token);
            Claims claims = JwtUtil.parseJWT(jwtConstants.getADMIN_SE_KEY(), token);

            // 3、获取用户ID ✅【修复点2】
            String stuID = claims.get("userId").toString();
            log.info("当前用户id：{}", stuID); // ✅【修复点3】

            // 存入上下文
            UserContext.setCurrentId(stuID);

            // 4、通过，放行
            return true;
        } catch (Exception ex) {
            // 无效令牌，返回401
            response.setStatus(401);
            return false;
        }
    }
}