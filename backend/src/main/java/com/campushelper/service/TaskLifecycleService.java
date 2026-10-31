package com.campushelper.service;

import com.campushelper.domain.task.*;
import com.campushelper.domain.task.event.*;
import com.campushelper.domain.task.exception.*;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskRating;
import com.campushelper.mapper.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskLifecycleService {

    private final TaskAccepterMapper taskMapper;
    private final TaskAcceptanceMapper acceptanceMapper;
    private final TaskRatingMapper ratingMapper;
    private final ApplicationEventPublisher events;

    @Transactional
    public Task accept(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.ACCEPT);

        if (task.getPublisherStuId().equals(actorStuId)) {
            throw new PermissionDeniedException("不能接自己发布的任务");
        }

        int rows = acceptanceMapper.tryAccept(taskId, task.getVersion(), actorStuId);
        if (rows == 0) {
            throw new TaskConflictException("这个任务刚被其他同学接走了，去任务大厅看看别的吧");
        }
        acceptanceMapper.upsertAcceptance(taskId, actorStuId);
        events.publishEvent(new TaskAcceptedEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        log.info("任务 {} 被 {} 接单", taskId, actorStuId);
        return taskMapper.getById(taskId);
    }

    @Transactional
    public Task withdraw(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.WITHDRAW);

        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能取消接单");
        }
        int rows = acceptanceMapper.withdrawToPublished(taskId, task.getVersion());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
        requireAcceptanceUpdated(acceptanceMapper.updateAcceptanceStatus(taskId, actorStuId, AcceptanceState.CANCELLED.code()));
        events.publishEvent(new TaskWithdrawnEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        return taskMapper.getById(taskId);
    }

    @Transactional
    public Task markDelivered(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskState next = TaskStateMachine.next(state, TaskAction.MARK_DELIVERED);

        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能标记完成");
        }
        transition(task, state, next);
        requireAcceptanceUpdated(acceptanceMapper.updateAcceptanceStatus(taskId, actorStuId, AcceptanceState.PENDING_CONFIRM.code()));
        events.publishEvent(new TaskDeliveredEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        return taskMapper.getById(taskId);
    }

    @Transactional
    public TaskCompletedEvent confirm(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskState next = TaskStateMachine.next(state, TaskAction.CONFIRM);

        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能确认完成");
        }
        transition(task, state, next);
        String accepterStuId = task.getAccepterStuId();
        requireAcceptanceUpdated(acceptanceMapper.updateAcceptanceStatus(taskId, accepterStuId, AcceptanceState.COMPLETED.code()));

        int score = ScorePolicy.onConfirm(task);
        TaskCompletedEvent event = new TaskCompletedEvent(taskId, task.getTitle(), accepterStuId, score);
        events.publishEvent(event);
        return event;
    }

    @Transactional
    public int rateAccepter(Long taskId, String actorStuId, int rating, String comment) {
        Task task = requireCompletedTask(taskId);
        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能评价接单人");
        }
        int score = ScorePolicy.onRatedAsAccepter(task, rating);
        saveRating(task, actorStuId, task.getAccepterStuId(), "publisher", rating, comment, score);
        return score;
    }

    @Transactional
    public int ratePublisher(Long taskId, String actorStuId, int rating, String comment) {
        Task task = requireCompletedTask(taskId);
        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能评价发布人");
        }
        int score = ScorePolicy.onRatedAsPublisher(rating);
        saveRating(task, actorStuId, task.getPublisherStuId(), "accepter", rating, comment, score);
        return score;
    }

    @Transactional
    public void cancel(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.CANCEL);
        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能撤销任务");
        }
        int rows = acceptanceMapper.transitionStatus(taskId, task.getVersion(), state.code(), TaskState.CANCELLED.code());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
        events.publishEvent(new TaskCancelledEvent(taskId, task.getTitle(), actorStuId));
    }

    private void saveRating(Task task, String rater, String ratee, String role, int rating, String comment, int score) {
        if (rating < 1 || rating > 10) {
            throw new IllegalArgumentException("评分必须在 1-10 之间");
        }
        if (ratingMapper.existsByTaskIdAndType(task.getId(), role)) {
            throw new TaskConflictException("你已经评价过这次互助了");
        }
        TaskRating ratingRow = new TaskRating();
        ratingRow.setTaskId(task.getId());
        ratingRow.setRaterStuId(rater);
        ratingRow.setRateeStuId(ratee);
        ratingRow.setRatingType(role);
        ratingRow.setRating(rating);
        ratingRow.setComment(comment);
        ratingMapper.insert(ratingRow);
        if (ratingMapper.countRaterRoles(task.getId()) == 2) {
            // 幂等推进：不依赖事务开始时读到的版本，任务已是已评价时影响行数为 0 也视为成功
            acceptanceMapper.markRated(task.getId());
            requireAcceptanceUpdated(acceptanceMapper.updateAcceptanceStatus(task.getId(), task.getAccepterStuId(),
                    AcceptanceState.RATED.code()));
        }
        events.publishEvent(new TaskRatedEvent(task.getId(), task.getTitle(), rater, ratee, role, rating, comment, score));
    }

    private void transition(Task task, TaskState from, TaskState to) {
        int rows = acceptanceMapper.transitionStatus(task.getId(), task.getVersion(), from.code(), to.code());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
    }

    private void requireAcceptanceUpdated(int rows) {
        if (rows == 0) {
            throw new TaskConflictException("接单状态已变化，请刷新后重试");
        }
    }

    private Task requireTask(Long taskId) {
        Task task = taskMapper.getById(taskId);
        if (task == null) {
            throw new TaskNotFoundException(taskId);
        }
        return task;
    }

    private Task requireCompletedTask(Long taskId) {
        // 评价路径先锁任务行，让并发评价的双方串行执行，避免交叉等待评分行造成死锁
        Task task = taskMapper.getByIdForUpdate(taskId);
        if (task == null) {
            throw new TaskNotFoundException(taskId);
        }
        TaskState state = TaskState.of(task.getCompletionStatus());
        if (state != TaskState.COMPLETED && state != TaskState.RATED) {
            throw new IllegalTaskTransitionException(state, "任务尚未完成，无法评价");
        }
        return task;
    }
}
