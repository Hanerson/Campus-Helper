package com.campushelper.mapper;

import com.campushelper.entity.Task;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 接单评价查询的集成测试。
 * 使用 @Transactional 让测试数据在结束后回滚，不污染种子数据库。
 */
@SpringBootTest
@Transactional
class TaskAcceptanceMapperTest {

    private static final String PUBLISHER = "241250013";
    private static final String CURRENT_ACCEPTER = "241250014";
    private static final String WITHDRAWN_ACCEPTER = "241250015";

    @Autowired
    private TaskAcceptanceMapper taskAcceptanceMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void pendingRatingQueriesOnlyJoinCurrentAccepterAcceptance() {
        Long taskId = insertCompletedTask();

        // 撤单的旧记录（status=4）与当前接单人的已完成记录（status=2）共存
        insertAcceptance(taskId, WITHDRAWN_ACCEPTER, 4);
        insertAcceptance(taskId, CURRENT_ACCEPTER, 2);

        List<Task> publisherRows = taskAcceptanceMapper
                .getTasksPendingRatingAsPublisher(PUBLISHER)
                .stream()
                .filter(task -> taskId.equals(task.getId()))
                .toList();
        assertEquals(1, publisherRows.size(), "发布人待评价列表不应重复返回同一任务");
        assertEquals(CURRENT_ACCEPTER, publisherRows.get(0).getAccepterStuId());

        List<Task> withdrawnRows = taskAcceptanceMapper
                .getTasksPendingRatingAsAccepter(WITHDRAWN_ACCEPTER)
                .stream()
                .filter(task -> taskId.equals(task.getId()))
                .toList();
        assertTrue(withdrawnRows.isEmpty(), "已撤单的接单人不应看到待评价任务");
    }

    private Long insertCompletedTask() {
        String title = "评价过滤测试-" + UUID.randomUUID();
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO task (title, description, location, price, is_urgent, publisher_stuID, " +
                            "accepter_stuID, completion_status, category, contact_info, start_time, end_time) " +
                            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 1 DAY))",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, title);
            ps.setString(2, "用于验证待评价查询只关联当前接单人");
            ps.setString(3, "仙林校区");
            ps.setString(4, "10");
            ps.setInt(5, 0);
            ps.setString(6, PUBLISHER);
            ps.setString(7, CURRENT_ACCEPTER);
            ps.setInt(8, 3);
            ps.setString(9, "其他事务");
            ps.setString(10, "微信：test");
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    private void insertAcceptance(Long taskId, String accepterStuId, int status) {
        jdbcTemplate.update(
                "INSERT INTO task_acceptance (task_id, accepter_stu_id, status, accepted_at, completed_at) " +
                        "VALUES (?, ?, ?, NOW(), NOW())",
                taskId, accepterStuId, status);
    }
}
