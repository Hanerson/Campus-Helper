package com.campushelper.service.event;

import com.campushelper.domain.task.event.TaskCompletedEvent;
import com.campushelper.domain.task.event.TaskRatedEvent;
import com.campushelper.service.LeaderboardService;
import com.campushelper.service.PointsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class PointsListener {

    private final PointsService pointsService;
    private final LeaderboardService leaderboardService;

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCompleted(TaskCompletedEvent e) {
        try {
            pointsService.award(e.accepterStuId(), e.taskId(), "TASK_COMPLETED", e.scoreEarned(), 1);
        } catch (Exception ex) {
            log.error("任务完成积分入账失败 task={} stu={}", e.taskId(), e.accepterStuId(), ex);
            return;
        }
        evictLeaderboards(e.taskId(), e.accepterStuId(), "TASK_COMPLETED");
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRated(TaskRatedEvent e) {
        String reason = "publisher".equals(e.raterRole()) ? "RATING_ACCEPTER" : "RATING_PUBLISHER";
        try {
            pointsService.award(e.rateeStuId(), e.taskId(), reason, e.scoreEarned(), 0);
        } catch (Exception ex) {
            log.error("评价积分入账失败 task={} stu={} reason={}", e.taskId(), e.rateeStuId(), reason, ex);
            return;
        }
        evictLeaderboards(e.taskId(), e.rateeStuId(), reason);
    }

    /**
     * 积分事务提交后再清理排行榜，避免排行榜按入账前的分数写入缓存并滞留。
     * 重复事件没有改动任何数据，这里仍做一次清理，代价可忽略且能覆盖并发读缓存的情况。
     */
    private void evictLeaderboards(Long taskId, String stuId, String reason) {
        try {
            leaderboardService.evictLeaderboards();
        } catch (Exception ex) {
            log.error("刷新排行榜缓存失败 task={} stu={} reason={}", taskId, stuId, reason, ex);
        }
    }
}
