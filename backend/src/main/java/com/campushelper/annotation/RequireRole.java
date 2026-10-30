package com.campushelper.annotation;

import java.lang.annotation.*;

/**
 * 角色校验注解，标注在控制器类或方法上，要求当前登录用户具备指定角色之一
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequireRole {
    String[] value();
}
