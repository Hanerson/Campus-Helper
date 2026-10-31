package com.campushelper.controller;

import com.campushelper.common.UserContext;
import com.campushelper.entity.Result;
import com.campushelper.entity.UserProfile;
import com.campushelper.service.UserProfileService;
import com.campushelper.storage.FileStorageService;
import com.campushelper.storage.MediaUrls;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/user/profile")
@RequiredArgsConstructor
@Slf4j
public class UserProfileController {

    private final UserProfileService userProfileService;
    private final FileStorageService fileStorageService;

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

        // 头像地址若为本站媒体，必须位于自己的 avatars 目录下
        String avatarUrl = profile.getAvatarUrl();
        if (MediaUrls.isMediaUrl(avatarUrl) && !MediaUrls.isOwnedBy(avatarUrl, "avatars", stuId)) {
            throw new IllegalArgumentException("头像地址无效，请重新上传");
        }

        userProfileService.updateProfile(profile);
        
        return Result.success("更新成功");
    }

    @PostMapping("/upload-avatar")
    public Result<String> uploadAvatar(@RequestParam("file") MultipartFile file) {
        String stuId = UserContext.getCurrentId();
        if (stuId == null || stuId.isBlank()) {
            throw new IllegalArgumentException("请先登录后再上传");
        }
        log.info("用户 {} 上传头像", stuId);

        // 1. 验证文件是否为空
        if (file == null || file.isEmpty()) {
            return Result.error("上传文件不能为空");
        }

        // 2. 验证文件类型（只允许图片）
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return Result.error("只允许上传图片文件");
        }

        // 3. 上传头像（按上传者隔离目录）
        String avatarUrl = fileStorageService.upload(file, "avatars/" + stuId);

        // 4. 更新用户资料中的头像URL
        userProfileService.updateAvatar(stuId, avatarUrl);

        // 5. 返回URL给前端
        return Result.success(avatarUrl);
    }
}