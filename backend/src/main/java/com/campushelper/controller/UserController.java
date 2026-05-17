package com.campushelper.controller;

import com.campushelper.DTO.UserLoginDTO;
import com.campushelper.DTO.UserRegisterDTO;
import com.campushelper.VO.UserLoginVO;
import com.campushelper.common.constants.JWTConstants;
import com.campushelper.common.constants.UserRoleConstants;
import com.campushelper.common.utils.JwtUtil;
import com.campushelper.entity.Result;
import com.campushelper.entity.User;
import com.campushelper.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@Slf4j
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTConstants jwtConstants;

    @Autowired
    private UserRoleConstants userRoleConstants;

    @PostMapping("/login")
    public Result<UserLoginVO> login(@RequestBody UserLoginDTO userLoginDTO) {
        log.info("用户登录：{}", userLoginDTO);

        // 1. 登录校验
        User user = userService.login(userLoginDTO.getStuID(), userLoginDTO.getPassword());

        if(user == null){
            return Result.error("wrong ID or password");
        }

        // 2. 生成JWT令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put(jwtConstants.getUSER_ID(), user.getStuID()); // 存入数据库真实用户ID

        String token = JwtUtil.createJWT(
                jwtConstants.getADMIN_SE_KEY(),
                jwtConstants.getTTL(),
                claims
        );

        // 3. 封装VO（绝对不返回密码！）
        UserLoginVO userLoginVO = UserLoginVO.builder()
                .stuID(user.getStuID())
                .token(token)
                .build();

        return Result.success(userLoginVO);
    }


    @PostMapping("/register")
    public Result<String> register(@RequestBody UserRegisterDTO userRegisterDTO) {
        log.info("用户注册：{}", userRegisterDTO);

        String stuID = userRegisterDTO.getStuID();

        // 1. 查询学号是否已存在
        if (userService.find(stuID)) {
            // 已存在 → 直接返回错误
            return Result.error("该学号已被注册");
        }

        // 2. 不存在 → 开始注册
        User user = new User(
                userRegisterDTO.getStuID(),
                userRegisterDTO.getEmail(),
                userRegisterDTO.getPassword(),
                userRoleConstants.USER
        );

        userService.register(user);

        // 3. 返回成功
        return Result.success("注册成功");
    }
}
