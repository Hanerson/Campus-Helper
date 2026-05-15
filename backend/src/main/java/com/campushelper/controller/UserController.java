package com.campushelper.controller;

import com.campushelper.common.utils.JwtUtils;
import com.campushelper.entity.Result;
import com.campushelper.entity.User;
import com.campushelper.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@Slf4j
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/user/login")
    public Result<String> login(@RequestBody User loginUser) {
        User userGet = userService.login(loginUser.getUsername(), loginUser.getPassword());

        if (userGet == null) {
            return Result.error("用户名或密码错误");
        }

        // 1. 准备载荷信息
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", userGet.getId());
        claims.put("username", userGet.getUsername());

        // 2. 生成真正的 JWT 安全令牌
        String token = JwtUtils.generateToken(claims);

        log.info("用户 {} 登录成功，令牌已生成", userGet.getUsername());

        // 3. 将令牌作为 Result 的 data 返回
        return Result.success(token);
    }

}
