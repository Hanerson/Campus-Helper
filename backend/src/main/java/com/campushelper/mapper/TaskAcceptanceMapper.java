package com.campushelper.mapper;

import com.campushelper.entity.Task;
import com.campushelper.entity.TaskAcceptance;
import org.apache.ibatis.annotations.*;

import java.util.List;

/**
 * 任务接单Mapper接口
 */
@Mapper
public interface TaskAcceptanceMapper {

    /**
     * 查询用户作为发布人，有待确认完成的任务（包含任务详情和接单人信息）
     * @param publisherStuId 发布人学号
     * @return 待确认的任务列表
     */
    @Select("SELECT t.*, ta.accepter_stu_id as accepterStuId, ta.status as acceptanceStatus, ta.accepted_at as acceptedAt " +
            "FROM task t " +
            "INNER JOIN task_acceptance ta ON t.id = ta.task_id " +
            "WHERE t.publisher_stuID = #{publisherStuId} " +
            "AND ta.status = 1 " +
            "ORDER BY ta.accepted_at DESC")
    List<Task> getTasksPendingConfirmation(@Param("publisherStuId") String publisherStuId);

    /**
     * 查询用户作为接单人，已接单但未完成的任务
     * @param accepterStuId 接单人学号
     * @return 已接单未完成的任务列表
     */
    @Select("SELECT t.*, ta.status as acceptanceStatus, ta.accepted_at as acceptedAt " +
            "FROM task t " +
            "INNER JOIN task_acceptance ta ON t.id = ta.task_id " +
            "WHERE ta.accepter_stu_id = #{accepterStuId} " +
            "AND ta.status IN (0, 1) " +
            "ORDER BY ta.accepted_at DESC")
    List<Task> getAcceptedTasksNotCompleted(@Param("accepterStuId") String accepterStuId);

    /**
     * 插入接单记录
     * @param acceptance 接单记录
     * @return 影响行数
     */
    @Insert("INSERT INTO task_acceptance (task_id, accepter_stu_id, status, accepted_at) " +
            "VALUES (#{taskId}, #{accepterStuId}, #{status}, #{acceptedAt})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(TaskAcceptance acceptance);

    /**
     * 更新接单状态为待确认完成
     * @param taskId 任务ID
     * @param accepterStuId 接单人学号
     * @return 影响行数
     */
    @Update("UPDATE task_acceptance SET status = 1 WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId}")
    int updateStatusToPendingConfirm(@Param("taskId") Long taskId, @Param("accepterStuId") String accepterStuId);

    /**
     * 更新接单状态为已完成
     * @param taskId 任务ID
     * @param accepterStuId 接单人学号
     * @return 影响行数
     */
    @Update("UPDATE task_acceptance SET status = 2, completed_at = NOW() WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId}")
    int updateStatusToCompleted(@Param("taskId") Long taskId, @Param("accepterStuId") String accepterStuId);

    /**
     * 更新任务的完成状态
     * @param taskId 任务ID
     * @param completionStatus 完成状态
     * @return 影响行数
     */
    @Update("UPDATE task SET completion_status = #{completionStatus} WHERE id = #{taskId}")
    int updateTaskCompletionStatus(@Param("taskId") Long taskId, @Param("completionStatus") Integer completionStatus);

    /**
     * 更新任务的接单人信息
     * @param taskId 任务ID
     * @param accepterStuId 接单人学号
     * @return 影响行数
     */
    @Update("UPDATE task SET accepter_stuID = #{accepterStuId} WHERE id = #{taskId}")
    int updateTaskAccepter(@Param("taskId") Long taskId, @Param("accepterStuId") String accepterStuId);

    /**
     * 根据任务ID和接单人查询接单记录
     * @param taskId 任务ID
     * @param accepterStuId 接单人学号
     * @return 接单记录
     */
    @Select("SELECT * FROM task_acceptance WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId}")
    TaskAcceptance getByTaskIdAndAccepter(@Param("taskId") Long taskId, @Param("accepterStuId") String accepterStuId);

    /**
     * 查询任务的接单记录
     * @param taskId 任务ID
     * @return 接单记录
     */
    @Select("SELECT * FROM task_acceptance WHERE task_id = #{taskId} AND status IN (0, 1)")
    TaskAcceptance getActiveAcceptanceByTaskId(@Param("taskId") Long taskId);

    /**
     * 更新接单状态为已评价
     * @param taskId 任务ID
     * @param accepterStuId 接单人学号
     * @return 影响行数
     */
    @Update("UPDATE task_acceptance SET status = 3 WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId}")
    int updateAcceptanceStatusToRated(@Param("taskId") Long taskId, @Param("accepterStuId") String accepterStuId);

    /**
     * 查询作为发布人，已完成但尚未评价接单人自己的任务。
     * 只关联任务当前的接单人且接单记录已完成的记录，避免撤单重接后旧记录重复返回。
     * 逻辑：任务完成状态 >= 3、接单记录属于当前接单人且为已完成/已评价、发布人还未评价接单人
     * @param publisherStuId 发布人学号
     * @return 待评价的任务列表
     */
    @Select("SELECT t.*, ta.accepter_stu_id as accepterStuId, ta.status as acceptanceStatus, ta.accepted_at as acceptedAt " +
            "FROM task t " +
            "INNER JOIN task_acceptance ta ON t.id = ta.task_id " +
            "WHERE t.publisher_stuID = #{publisherStuId} " +
            "AND t.completion_status >= 3 " +
            "AND ta.accepter_stu_id = t.accepter_stuID AND ta.status IN (2, 3) " +
            "AND NOT EXISTS (SELECT 1 FROM task_rating tr WHERE tr.task_id = t.id AND tr.rater_role = 'publisher') " +
            "ORDER BY ta.completed_at DESC")
    List<Task> getTasksPendingRatingAsPublisher(@Param("publisherStuId") String publisherStuId);

    /**
     * 查询作为接单人，已完成但尚未评价发布人的任务。
     * 只关联任务当前的接单人且接单记录已完成的记录，撤单后旧记录不再产生待评价项。
     * 逻辑：任务完成状态 >= 3、接单记录属于当前接单人且为已完成/已评价、接单人还未评价发布人
     * @param accepterStuId 接单人学号
     * @return 待评价的任务列表
     */
    @Select("SELECT t.*, ta.status as acceptanceStatus, ta.accepted_at as acceptedAt " +
            "FROM task t " +
            "INNER JOIN task_acceptance ta ON t.id = ta.task_id " +
            "WHERE ta.accepter_stu_id = #{accepterStuId} " +
            "AND t.completion_status >= 3 " +
            "AND ta.accepter_stu_id = t.accepter_stuID AND ta.status IN (2, 3) " +
            "AND NOT EXISTS (SELECT 1 FROM task_rating tr WHERE tr.task_id = t.id AND tr.rater_role = 'accepter') " +
            "ORDER BY ta.completed_at DESC")
    List<Task> getTasksPendingRatingAsAccepter(@Param("accepterStuId") String accepterStuId);

    /**
     * 乐观锁接单：仅当任务仍为待接单且版本一致时才更新接单人
     * @param taskId 任务ID
     * @param expectedVersion 期望版本号
     * @param accepterStuId 接单人学号
     * @return 影响行数
     */
    @Update("UPDATE task SET accepter_stuID = #{accepterStuId}, completion_status = 1, version = version + 1 " +
            "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 0")
    int tryAccept(@Param("taskId") Long taskId,
                  @Param("expectedVersion") int expectedVersion,
                  @Param("accepterStuId") String accepterStuId);

    /**
     * 乐观锁状态流转：仅当版本与当前状态均匹配时才更新完成状态
     * @param taskId 任务ID
     * @param expectedVersion 期望版本号
     * @param expectedStatus 期望的当前完成状态
     * @param nextStatus 目标完成状态
     * @return 影响行数
     */
    @Update("UPDATE task SET completion_status = #{nextStatus}, version = version + 1 " +
            "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = #{expectedStatus}")
    int transitionStatus(@Param("taskId") Long taskId,
                         @Param("expectedVersion") int expectedVersion,
                         @Param("expectedStatus") int expectedStatus,
                         @Param("nextStatus") int nextStatus);

    /**
     * 乐观锁撤回：接单人撤单，任务恢复为待接单
     * @param taskId 任务ID
     * @param expectedVersion 期望版本号
     * @return 影响行数
     */
    @Update("UPDATE task SET accepter_stuID = NULL, completion_status = 0, version = version + 1 " +
            "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 1")
    int withdrawToPublished(@Param("taskId") Long taskId,
                            @Param("expectedVersion") int expectedVersion);

    /**
     * 更新接单记录状态
     * @param taskId 任务ID
     * @param stuId 接单人学号
     * @param status 接单状态
     * @return 影响行数
     */
    @Update("UPDATE task_acceptance SET status = #{status} " +
            "WHERE task_id = #{taskId} AND accepter_stu_id = #{stuId}")
    int updateAcceptanceStatus(@Param("taskId") Long taskId,
                               @Param("stuId") String stuId,
                               @Param("status") int status);

    /**
     * 幂等标记任务为已评价：仅当任务处于已完成或已评价状态时生效，
     * 不依赖客户端携带的版本号，重复执行不会失败
     * @param taskId 任务ID
     * @return 影响行数
     */
    @Update("UPDATE task SET completion_status = 4, version = version + 1 " +
            "WHERE id = #{taskId} AND completion_status IN (3, 4)")
    int markRated(@Param("taskId") Long taskId);

    /**
     * 写入或重置接单记录（同一任务同一接单人仅保留一条）
     * @param taskId 任务ID
     * @param stuId 接单人学号
     * @return 影响行数
     */
    @Insert("INSERT INTO task_acceptance (task_id, accepter_stu_id, status, accepted_at) " +
            "VALUES (#{taskId}, #{stuId}, 0, NOW()) " +
            "ON DUPLICATE KEY UPDATE status = 0, accepted_at = NOW(), completed_at = NULL")
    int upsertAcceptance(@Param("taskId") Long taskId, @Param("stuId") String stuId);
}
