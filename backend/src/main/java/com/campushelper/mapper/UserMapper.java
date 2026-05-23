package com.campushelper.mapper;

import com.campushelper.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper {

    /**
     * 根据学号查询用户
     */
    @Select("select * from user where stuID = #{stuID}")
    User getByStuID(@Param("stuID") String stuID);

    /**
     * 注册用户
     */
    @Insert("insert into user(stuID, email, password, role) values(#{stuID}, #{email}, #{password}, #{role})")
    int insert(User user);
}