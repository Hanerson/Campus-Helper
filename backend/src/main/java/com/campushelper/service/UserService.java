package com.campushelper.service;

import com.campushelper.entity.User;
import com.campushelper.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserMapper userMapper;  // 注入Mapper

    // 登录
    public User login(String stuID, String password) {
        // 调用 Mapper 查询数据库
        User user = userMapper.getByStuID(stuID);

        if (user == null || !user.getPassword().equals(password)) {
            return null;
        }
        return user;
    }

    // 注册
    public void register(User user) {
        userMapper.insert(user);
    }

    public boolean find(String stuID){
        User user = userMapper.getByStuID(stuID);

        return user != null;
    }
}