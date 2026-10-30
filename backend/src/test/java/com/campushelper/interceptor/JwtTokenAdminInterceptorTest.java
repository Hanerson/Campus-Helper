package com.campushelper.interceptor;

import com.campushelper.annotation.RequireRole;
import com.campushelper.common.UserContext;
import com.campushelper.common.constants.JWTConstants;
import com.campushelper.common.constants.UserRoleConstants;
import com.campushelper.common.utils.JwtUtil;
import com.campushelper.config.JwtProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.method.HandlerMethod;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtTokenAdminInterceptorTest {

    private static final String TEST_SECRET = "unit-test-only-secret-do-not-reuse";
    private static final String TOKEN_HEADER = "Authorization";
    private static final String ADMIN_ID = "241250000";
    private static final String USER_ID = "241250001";

    private JwtTokenAdminInterceptor interceptor;
    private HttpServletRequest request;
    private HttpServletResponse response;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties();
        properties.setAdminSecretKey(TEST_SECRET);
        properties.setAdminTtl(7200000L);
        properties.setAdminTokenName(TOKEN_HEADER);

        interceptor = new JwtTokenAdminInterceptor(properties);
        request = mock(HttpServletRequest.class);
        response = mock(HttpServletResponse.class);
    }

    @AfterEach
    void tearDown() {
        UserContext.clear();
    }

    @Test
    void ordinaryUserIsForbiddenOnAdminHandlerAndContextIsCleared() throws Exception {
        when(request.getHeader(TOKEN_HEADER)).thenReturn("Bearer " + token(USER_ID, UserRoleConstants.USER));
        HandlerMethod handler = new HandlerMethod(new FixtureController(), "adminOnly");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertFalse(allowed);
        verify(response).setStatus(403);
        assertNull(UserContext.getCurrentId());
        assertNull(UserContext.getRole());
    }

    @Test
    void adminIsAllowedOnAdminHandlerAndContextIsPopulated() throws Exception {
        when(request.getHeader(TOKEN_HEADER)).thenReturn("Bearer " + token(ADMIN_ID, UserRoleConstants.ADMIN));
        HandlerMethod handler = new HandlerMethod(new FixtureController(), "adminOnly");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertTrue(allowed);
        verify(response, never()).setStatus(anyInt());
        assertEquals(ADMIN_ID, UserContext.getCurrentId());
        assertEquals(UserRoleConstants.ADMIN, UserContext.getRole());
    }

    @Test
    void ordinaryUserIsAllowedOnUnannotatedHandler() throws Exception {
        when(request.getHeader(TOKEN_HEADER)).thenReturn("Bearer " + token(USER_ID, UserRoleConstants.USER));
        HandlerMethod handler = new HandlerMethod(new FixtureController(), "openEndpoint");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertTrue(allowed);
        verify(response, never()).setStatus(anyInt());
        assertEquals(USER_ID, UserContext.getCurrentId());
        assertEquals(UserRoleConstants.USER, UserContext.getRole());
    }

    @Test
    void missingAuthorizationHeaderReturnsUnauthorized() throws Exception {
        when(request.getHeader(TOKEN_HEADER)).thenReturn(null);
        HandlerMethod handler = new HandlerMethod(new FixtureController(), "adminOnly");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertFalse(allowed);
        verify(response).setStatus(401);
        assertNull(UserContext.getCurrentId());
        assertNull(UserContext.getRole());
    }

    @Test
    void inheritedClassLevelRequireRoleIsHonoured() throws Exception {
        when(request.getHeader(TOKEN_HEADER)).thenReturn("Bearer " + token(USER_ID, UserRoleConstants.USER));
        HandlerMethod handler = new HandlerMethod(new InheritedAdminController(), "stats");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertFalse(allowed);
        verify(response).setStatus(403);
        assertNull(UserContext.getRole());
    }

    @Test
    void tokenWithoutRoleClaimIsTreatedAsOrdinaryUser() throws Exception {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JWTConstants.USER_ID, USER_ID);
        String token = JwtUtil.createJWT(TEST_SECRET, 7200000L, claims);
        when(request.getHeader(TOKEN_HEADER)).thenReturn("Bearer " + token);
        HandlerMethod handler = new HandlerMethod(new FixtureController(), "adminOnly");

        boolean allowed = interceptor.preHandle(request, response, handler);

        assertFalse(allowed);
        verify(response).setStatus(403);
        assertNull(UserContext.getRole());
    }

    private String token(String stuID, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JWTConstants.USER_ID, stuID);
        claims.put("role", role);
        return JwtUtil.createJWT(TEST_SECRET, 7200000L, claims);
    }

    static class FixtureController {
        @RequireRole(UserRoleConstants.ADMIN)
        public void adminOnly() {
        }

        public void openEndpoint() {
        }
    }

    @RequireRole(UserRoleConstants.ADMIN)
    static class BaseAdminController {
    }

    static class InheritedAdminController extends BaseAdminController {
        public void stats() {
        }
    }
}
