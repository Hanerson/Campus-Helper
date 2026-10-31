package com.campushelper.mapper;

import com.campushelper.entity.Task;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 运营统计与后台管理Mapper接口
 */
@Mapper
public interface StatsMapper {

    /**
     * 统计全部有效任务数（不含已下架）
     * @return 任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE completion_status <> 5")
    long countAllTasks();

    /**
     * 统计已完成任务数
     * @return 已完成任务数
     */
    @Select("SELECT COUNT(*) FROM task WHERE completion_status IN (3, 4)")
    long countCompletedTasks();

    /**
     * 统计近 7 天新增有效任务数
     * @return 近 7 天任务数
     */
    @Select("SELECT COUNT(*) FROM task WHERE created_at >= NOW() - INTERVAL 7 DAY AND completion_status <> 5")
    long countRecentTasks();

    /**
     * 统计活跃用户数（当前有未终态接单记录的用户）
     * @return 活跃用户数
     */
    @Select("SELECT COUNT(DISTINCT accepter_stu_id) FROM task_acceptance WHERE status IN (0,1,2,3)")
    long countActiveUsers();

    /**
     * 统计平均评分
     * @return 平均评分
     */
    @Select("SELECT COALESCE(AVG(rating), 0) FROM task_rating")
    double averageRating();

    /**
     * 后台分页查询任务（可按完成状态筛选）
     * @param status 完成状态，为空则不过滤
     * @param offset 偏移量
     * @param limit 每页数量
     * @return 任务列表
     */
    @Select("SELECT * FROM task " +
            "WHERE (#{status} IS NULL OR completion_status = #{status}) " +
            "ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> listTasks(@Param("status") Integer status,
                         @Param("offset") int offset,
                         @Param("limit") int limit);

    /**
     * 下架任务
     * @param taskId 任务ID
     * @return 影响行数
     */
    @Update("UPDATE task SET completion_status = 5, version = version + 1 " +
            "WHERE id = #{taskId} AND completion_status IN (0, 1, 2)")
    int offlineTask(@Param("taskId") Long taskId);
}
