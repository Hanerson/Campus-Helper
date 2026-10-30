package com.campushelper.service.event;

import com.campushelper.domain.task.event.*;
import com.campushelper.service.LeaderboardService;
import com.campushelper.service.TaskQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class CacheEvictionListener {

    private final TaskQueryService taskQueryService;
    private final LeaderboardService leaderboardService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskAccepted(TaskAcceptedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskWithdrawn(TaskWithdrawnEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskDelivered(TaskDeliveredEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskCompleted(TaskCompletedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskRated(TaskRatedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskCancelled(TaskCancelledEvent event) { evict(); }

    private void evict() {
        taskQueryService.evictTaskCaches();
        leaderboardService.evictLeaderboards();
    }
}
