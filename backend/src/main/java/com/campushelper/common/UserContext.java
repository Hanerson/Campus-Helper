package com.campushelper.common;

public class UserContext {
    private static final ThreadLocal<String> THREAD_LOCAL = new ThreadLocal<>();

    // 存入当前登录用户的ID
    public static void setCurrentId(String id) {
        THREAD_LOCAL.set(id);
    }

    // 获取当前登录用户的ID
    public static String getCurrentId() {
        return THREAD_LOCAL.get();
    }

    // 必须在请求结束时清理，防止线程池导致的内存泄漏
    public static void clear() {
        THREAD_LOCAL.remove();
    }
}