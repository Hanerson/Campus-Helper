package com.campushelper.controller;

import com.campushelper.DTO.UserLoginDTO;
import com.campushelper.DTO.UserRegisterDTO;
import com.campushelper.VO.UserLoginVO;
import com.campushelper.common.UserContext;
import com.campushelper.common.constants.JWTConstants;
import com.campushelper.common.constants.UserRoleConstants;
import com.campushelper.common.utils.JwtUtil;
import com.campushelper.common.utils.PasswordUtil;
import com.campushelper.config.JwtProperties;
import com.campushelper.entity.Result;
import com.campushelper.entity.User;
import com.campushelper.service.TaskCompletionService;
import com.campushelper.service.UserProfileService;
import com.campushelper.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@Slf4j
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final JwtProperties jwtProperties;
    private final UserProfileService userProfileService;
    private final TaskCompletionService taskCompletionService;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Valid @RequestBody UserLoginDTO userLoginDTO) {
        log.info("用户登录：{}", userLoginDTO.getStuID());

        // 1. 登录校验
        User user = userService.login(userLoginDTO.getStuID(), userLoginDTO.getPassword());

        if(user == null){
            return Result.error("wrong ID or password");
        }

        // 2. 生成JWT令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put(JWTConstants.USER_ID, user.getStuID());
        claims.put("role", user.getRole() == null ? UserRoleConstants.USER : user.getRole());

        String token = JwtUtil.createJWT(
                jwtProperties.getAdminSecretKey(),
                jwtProperties.getAdminTtl(),
                claims
        );

        // 3. 封装VO（绝对不返回密码！）
        UserLoginVO userLoginVO = UserLoginVO.builder()
                .stuID(user.getStuID())
                .token(token)
                .build();

        // 4. 获取登录提醒信息
        Map<String, Object> reminders = taskCompletionService.getLoginReminders(user.getStuID());
        
        // 5. 返回结果，包含提醒信息
        Map<String, Object> responseData = new HashMap<>();
        responseData.put("loginInfo", userLoginVO);
        responseData.put("reminders", reminders);

        UserContext.setCurrentId(user.getStuID());

        return Result.success(responseData);
    }

    @PostMapping("/register")
    public Result<String> register(@Valid @RequestBody UserRegisterDTO dto) {
        log.info("用户注册：{}", dto.getStuID());
        
        if (userService.find(dto.getStuID())) {
            return Result.error("repeated ID");
        }

        // 加密密码
        String encodedPassword = PasswordUtil.encode(dto.getPassword());
        
        User user = new User(dto.getStuID(), dto.getEmail(), encodedPassword, UserRoleConstants.USER);
        userService.register(user);

        // 自动创建个人资料
        userProfileService.initProfile(dto.getStuID());

        return Result.success("registered successfully");
    }
}
