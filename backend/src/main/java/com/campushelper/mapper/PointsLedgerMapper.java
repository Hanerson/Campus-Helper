package com.campushelper.mapper;

import com.campushelper.entity.PointsLedger;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

/**
 * 积分流水Mapper接口
 */
@Mapper
public interface PointsLedgerMapper {

    /**
     * 写入积分流水（同一任务同一原因重复写入时幂等忽略）
     * @param ledger 积分流水
     * @return 影响行数
     */
    @Insert("INSERT IGNORE INTO points_ledger (stu_id, task_id, reason, amount) " +
            "VALUES (#{stuId}, #{taskId}, #{reason}, #{amount})")
    int insert(PointsLedger ledger);

    /**
     * 累加用户积分与完成任务数（积分不会低于 0）
     * @param stuId 学号
     * @param amount 积分增量
     * @param tasksDelta 完成任务数增量
     * @return 影响行数
     */
    @Update("UPDATE user_profile " +
            "SET score = GREATEST(score + #{amount}, 0), " +
            "    tasks_completed = tasks_completed + #{tasksDelta} " +
            "WHERE stu_id = #{stuId}")
    int applyScore(@Param("stuId") String stuId,
                   @Param("amount") int amount,
                   @Param("tasksDelta") int tasksDelta);
}
