package com.campushelper.service.event;

import com.campushelper.domain.task.event.*;
import com.campushelper.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationListener {

    private final NotificationService notificationService;

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onAccepted(TaskAcceptedEvent e) {
        notificationService.send("TASK_ACCEPTED", "你的任务被接单了",
                e.accepterStuId() + " 接下了「" + e.taskTitle() + "」，可以和对方联系了。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onWithdrawn(TaskWithdrawnEvent e) {
        notificationService.send("TASK_WITHDRAWN", "接单方取消了接单",
                e.accepterStuId() + " 取消了「" + e.taskTitle() + "」的接单，任务已重新上架。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onDelivered(TaskDeliveredEvent e) {
        notificationService.send("TASK_DELIVERED", "接单方已标记完成",
                "「" + e.taskTitle() + "」等待你确认完成。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCompleted(TaskCompletedEvent e) {
        notificationService.send("TASK_COMPLETED", "任务已确认完成",
                "「" + e.taskTitle() + "」已完成，你获得 " + e.scoreEarned() + " 积分。别忘了互相评价。",
                e.accepterStuId(), null, e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRated(TaskRatedEvent e) {
        notificationService.send("RATING_RECEIVED", "收到新的评价",
                e.raterStuId() + " 给了你评价\n评分: " + e.rating() + "/10\n评价内容: "
                        + (e.comment() == null || e.comment().isBlank() ? "无" : e.comment()),
                e.rateeStuId(), e.raterStuId(), e.taskId());
    }
}
