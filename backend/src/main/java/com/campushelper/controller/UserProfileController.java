package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Result;
import com.campushelper.entity.UserProfile;
import com.campushelper.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user/profile")
@RequiredArgsConstructor
@Slf4j
public class UserProfileController {

    private final UserProfileService userProfileService;

    /**
     * 获取个人资料
     */
    @GetMapping("/me")
    public Result<UserProfile> getMyProfile() {
        String stuId = UserContext.getCurrentId();
        log.info("获取用户资料: {}", stuId);
        UserProfile profile = userProfileService.getProfile(stuId);
        
        if (profile == null) {
            return Result.error("用户资料不存在");
        }
        
        return Result.success(profile);
    }

    /**
     * 更新个人资料
     */
    @PutMapping("/update")
    public Result<String> updateProfile(@RequestBody UserProfile profile) {
        String stuId = UserContext.getCurrentId();
        log.info("更新用户资料: {}", stuId);
        
        // 确保只能更新自己的资料
        profile.setStuId(stuId);
        userProfileService.updateProfile(profile);
        
        return Result.success("更新成功");
    }
}