package com.campushelper.mapper;

import com.campushelper.entity.UserProfile;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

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

    /**
     * 更新用户积分和完成任务数
     */
    @Update("UPDATE user_profile SET score=#{score}, tasks_completed=#{tasksCompleted} WHERE stu_id=#{stuId}")
    int updateScoreAndTasks(UserProfile profile);

    /**
     * 根据积分排名获取用户列表
     */
    @Select("SELECT * FROM user_profile ORDER BY score DESC LIMIT #{limit}")
    List<UserProfile> getTopByScore(@Param("limit") int limit);

    /**
     * 根据完成任务数排名获取用户列表
     */
    @Select("SELECT * FROM user_profile ORDER BY tasks_completed DESC LIMIT #{limit}")
    List<UserProfile> getTopByTasksCompleted(@Param("limit") int limit);

    /**
     * 根据综合得分排名获取用户列表
     * 综合得分 = (score / 10 * 0.3) + tasks_completed
     */
    @Select("SELECT *, ((score / 10.0 * 0.3) + tasks_completed) as composite_score " +
            "FROM user_profile ORDER BY composite_score DESC LIMIT #{limit}")
    List<UserProfile> getTopByCompositeScore(@Param("limit") int limit);
}