package com.campushelper.service;

import com.campushelper.common.utils.PasswordUtil;
import com.campushelper.entity.User;
import com.campushelper.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserMapper userMapper;

    /**
     * 登录验证
     * @param stuID 学号
     * @param password 密码
     * @return 用户信息，验证失败返回null
     */
    public User login(String stuID, String password) {
        User user = userMapper.getByStuID(stuID);
        
        if (user == null) {
            log.warn("用户不存在: {}", stuID);
            return null;
        }
        
        boolean matches;
        String dbPassword = user.getPassword();
        
        // 判断是否为 BCrypt 加密密码
        if (dbPassword.startsWith("$2a$")) {
            // BCrypt 加密密码，使用 matches 验证
            matches = PasswordUtil.matches(password, dbPassword);
            log.info("使用 BCrypt 验证密码，结果: {}", matches);
        } else {
            // 明文密码，直接比较（仅用于兼容旧数据）
            matches = password.equals(dbPassword);
            log.warn("检测到明文密码，建议重新注册用户以使用加密存储");
        }
        
        if (!matches) {
            log.warn("密码验证失败: {}", stuID);
            return null;
        }
        
        return user;
    }

    /**
     * 注册用户
     * @param user 用户信息
     */
    @Transactional
    public void register(User user) {
        userMapper.insert(user);
    }

    /**
     * 检查学号是否存在
     * @param stuID 学号
     * @return 是否存在
     */
    public boolean find(String stuID){
        return userMapper.getByStuID(stuID) != null;
    }
}