package com.campushelper.service;

import com.campushelper.entity.UserProfile;
import com.campushelper.mapper.UserProfileMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileMapper userProfileMapper;

    /**
     * 获取个人资料
     * @param stuId 学号
     * @return 用户资料
     */
    public UserProfile getProfile(String stuId) {
        return userProfileMapper.getByStuId(stuId);
    }

    /**
     * 注册时初始化资料
     * @param stuId 学号
     */
    @Transactional
    public void initProfile(String stuId) {
        userProfileMapper.initProfile(stuId, stuId); // 默认昵称=学号
    }

    /**
     * 修改个人资料
     * @param profile 用户资料
     */
    @Transactional
    public void updateProfile(UserProfile profile) {
        userProfileMapper.updateProfile(profile);
    }

    /**
     * 更新用户头像
     * @param stuId 学号
     * @param avatarUrl 头像URL
     */
    @Transactional
    public void updateAvatar(String stuId, String avatarUrl) {
        userProfileMapper.updateAvatar(stuId, avatarUrl);
    }
}