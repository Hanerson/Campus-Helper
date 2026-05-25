package com.campushelper.mapper;

import com.campushelper.entity.UserProfile;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface UserProfileMapper {

    /**
     * 查询个人资料
     */
    @Select("SELECT * FROM user_profile WHERE stu_id = #{stuId}")
    UserProfile getByStuId(@Param("stuId") String stuId);

    /**
     * 初始化资料（注册时自动创建）
     */
    @Insert("INSERT INTO user_profile(stu_id, nickname, score, tasks_completed) " +
            "VALUES(#{stuId}, #{nickname}, 0, 0)")
    int initProfile(@Param("stuId") String stuId, @Param("nickname") String nickname);

    /**
     * 更新资料
     */
    @Update("UPDATE user_profile SET " +
            "nickname=#{nickname}, " +
            "campus=#{campus}, " +
            "department=#{department}, " +
            "bio=#{bio}, " +
            "contact_wex=#{contactWex} " +
            "WHERE stu_id=#{stuId}")
    int updateProfile(UserProfile profile);

    /**
     * 更新用户头像
     */
    @Update("UPDATE user_profile SET avatar_url=#{avatarUrl} WHERE stu_id=#{stuId}")
    int updateAvatar(@Param("stuId") String stuId, @Param("avatarUrl") String avatarUrl);
}