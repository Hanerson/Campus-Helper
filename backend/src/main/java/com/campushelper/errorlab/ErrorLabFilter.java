package com.campushelper.errorlab;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * TracePulse 测试用的过滤器：只拦截 /__error-lab/filter，并在进入 DispatcherServlet 之前抛出异常。
 *
 * <p>TracePulse 只监听 Spring MVC 的 HandlerExceptionResolver，因此这个场景虽然会返回 500，
 * 但不应该出现在工作台中，用来验证“过滤器层异常不采集”的边界。</p>
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 5)
public class ErrorLabFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        if ("/__error-lab/filter".equals(request.getRequestURI())) {
            throw new IllegalStateException("error-lab: filter boom");
        }
        filterChain.doFilter(request, response);
    }
}
