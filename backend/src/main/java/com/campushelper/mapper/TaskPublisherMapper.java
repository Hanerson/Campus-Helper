package com.campushelper.mapper;

import com.campushelper.entity.Task;
import org.apache.ibatis.annotations.*;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface TaskPublisherMapper {

    /**
     * 发布任务
     */
    @Insert("INSERT INTO task(title, description, location, price, is_urgent, publisher_stuID, " +
            "category, contact_info, requirement_detail, images, start_time, end_time, completion_status) " +
            "VALUES(#{title}, #{description}, #{location}, #{price}, #{isUrgent}, #{publisherStuId}, " +
            "#{category}, #{contactInfo}, #{requirementDetail}, #{images}, #{startTime}, #{endTime}, 0)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertTask(Task task);

    /**
     * 根据ID查询任务
     */
    @Select("SELECT * FROM task WHERE id = #{id}")
    Task getById(@Param("id") Long id);

    /**
     * 分页查询当前用户发布的任务
     */
    @Select("SELECT * FROM task WHERE publisher_stuID = #{publisherStuId} ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> getTasksByPublisher(@Param("publisherStuId") String publisherStuId, 
                                    @Param("offset") int offset, 
                                    @Param("limit") int limit);

    /**
     * 统计当前用户发布的任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE publisher_stuID = #{publisherStuId}")
    int countTasksByPublisher(@Param("publisherStuId") String publisherStuId);

    /**
     * 更新任务（只能更新自己的、仍处于待接单状态的任务）
     */
    @Update("UPDATE task SET " +
            "title=#{title}, " +
            "description=#{description}, " +
            "location=#{location}, " +
            "price=#{price}, " +
            "is_urgent=#{isUrgent}, " +
            "category=#{category}, " +
            "contact_info=#{contactInfo}, " +
            "requirement_detail=#{requirementDetail}, " +
            "images=#{images}, " +
            "start_time=#{startTime}, " +
            "end_time=#{endTime} " +
            "WHERE id=#{id} AND publisher_stuID=#{publisherStuId} AND completion_status = 0")
    int updateTask(Task task);

    /**
     * 删除任务（只能删除自己的任务）
     */
    @Delete("DELETE FROM task WHERE id = #{id} AND publisher_stuID = #{publisherStuId}")
    int deleteTask(@Param("id") Long id, @Param("publisherStuId") String publisherStuId);

    /**
     * 自动下架过期任务（当前时间超过截止时间，且仍是无人接单的待接单任务）。
     * 已接单、待确认、已完成、已评价的任务必须保留，否则历史与积分数据会丢失。
     */
    @Update("DELETE FROM task WHERE end_time < #{now} AND completion_status = 0")
    int deleteExpiredTasks(@Param("now") LocalDateTime now);
}
