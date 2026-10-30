package com.campushelper.mapper;

import com.campushelper.entity.TaskRating;
import org.apache.ibatis.annotations.*;

/**
 * 任务评价Mapper接口
 */
@Mapper
public interface TaskRatingMapper {

    /**
     * 插入评价记录
     * @param rating 评价对象
     * @return 影响行数
     */
    @Insert("INSERT INTO task_rating (task_id, rater_stu_id, ratee_stu_id, rater_role, rating, comment) " +
            "VALUES (#{taskId}, #{raterStuId}, #{rateeStuId}, #{ratingType}, #{rating}, #{comment})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(TaskRating rating);

    /**
     * 查询任务的指定类型评价
     * @param taskId 任务ID
     * @param ratingType 评价类型
     * @return 评价记录
     */
    @Select("SELECT * FROM task_rating WHERE task_id = #{taskId} AND rater_role = #{ratingType}")
    TaskRating getByTaskIdAndType(@Param("taskId") Long taskId, @Param("ratingType") String ratingType);

    /**
     * 检查是否已存在评价
     * @param taskId 任务ID
     * @param ratingType 评价类型
     * @return 是否存在
     */
    @Select("SELECT COUNT(*) > 0 FROM task_rating WHERE task_id = #{taskId} AND rater_role = #{ratingType}")
    boolean existsByTaskIdAndType(@Param("taskId") Long taskId, @Param("ratingType") String ratingType);

    /**
     * 统计任务已评价的角色数量（用于判断双方是否都完成评价）。
     * 使用加锁读，让并发评价的另一方在提交后能看到本事务写入的评价记录，
     * 避免双方各自只看到自己的评价而都未能将任务推进到已评价。
     * @param taskId 任务ID
     * @return 不同评价角色的数量
     */
    @Select("SELECT COUNT(DISTINCT rater_role) FROM task_rating WHERE task_id = #{taskId} FOR UPDATE")
    int countRaterRoles(@Param("taskId") Long taskId);
}
