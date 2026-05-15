package com.campushelper.service;


import com.campushelper.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@Service
public class UserService {
    List<User> tempDB = new ArrayList<>();

    public UserService(){
        User admin = new User(
                241250013L,
                "hanerson",
                "123456",
                "admin"
        );

        tempDB.add(admin);
    }


    /**
     * 登录：成功就返回用户，否则返回null
     *
     * @param username
     * @param password
     * @return
     */
    public User login(String username, String password){
        for(User user : tempDB){
            if(user.getPassword().equals(password) && user.getUsername().equals(username)){
                return user;
            }
        }

        return null;
    }
}
