import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, CheckCircle, Clock, Star, X, Bell } from 'lucide-react';
import { taskCompletionAPI, taskRatingAPI, notificationAPI } from '../services/api';
import { useToast } from './ui/useToast';
import RatingModal from './RatingModal';
import RatingDetailModal from './RatingDetailModal';
import { formatDateTime } from '../utils/format';

const EMPTY_TODO = {
    pendingConfirm: [],
    inProgress: [],
    pendingRateAsPublisher: [],
    pendingRateAsAccepter: []
};

// 点击后会跳转到任务详情的通知类型。
const TASK_NOTIFICATION_TYPES = ['TASK_ACCEPTED', 'TASK_WITHDRAWN', 'TASK_DELIVERED', 'TASK_COMPLETED'];

/**
 * 我的待办组件 - 固定在页面右下角
 */
export default function TodoList() {
    const navigate = useNavigate();
    const toast = useToast();
    const toastRef = useRef(toast);
    useEffect(() => { toastRef.current = toast; });

    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('todo'); // 'todo' or 'notification'
    const [todoData, setTodoData] = useState(EMPTY_TODO);
    const [loading, setLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    // 通知列表与未读数
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // 评价弹窗状态
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [ratingTask, setRatingTask] = useState(null);
    const [ratingType, setRatingType] = useState('');

    // 通知详情弹窗状态
    const [showRatingDetail, setShowRatingDetail] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);

    const refresh = () => setRefreshKey((key) => key + 1);

    // 面板打开时才加载数据；关闭时不发请求。
    useEffect(() => {
        if (!isOpen) return undefined;
        let cancelled = false;

        const load = async () => {
            setLoading(true);

            try {
                const todoResult = await taskCompletionAPI.getTodoList();
                if (!cancelled && todoResult?.data) {
                    setTodoData({
                        pendingConfirm: todoResult.data.pendingConfirm ?? [],
                        inProgress: todoResult.data.inProgress ?? [],
                        pendingRateAsPublisher: todoResult.data.pendingRateAsPublisher ?? [],
                        pendingRateAsAccepter: todoResult.data.pendingRateAsAccepter ?? []
                    });
                }
            } catch (err) {
                if (!cancelled) toastRef.current?.error(err?.message || '待办加载失败');
            }

            try {
                const unreadResult = await notificationAPI.getUnreadCount();
                if (!cancelled) setUnreadCount(unreadResult?.data?.unreadCount ?? 0);
            } catch (err) {
                if (!cancelled) toastRef.current?.error(err?.message || '未读通知加载失败');
            }

            if (activeTab === 'notification') {
                try {
                    const result = await notificationAPI.getNotifications();
                    if (!cancelled) setNotifications(result?.data ?? []);
                } catch (err) {
                    if (!cancelled) toastRef.current?.error(err?.message || '通知列表加载失败');
                }
            }

            if (!cancelled) setLoading(false);
        };

        load();
        return () => { cancelled = true; };
    }, [isOpen, activeTab, refreshKey]);

    const pendingConfirm = todoData.pendingConfirm ?? [];
    const inProgress = todoData.inProgress ?? [];
    const pendingRateAsPublisher = todoData.pendingRateAsPublisher ?? [];
    const pendingRateAsAccepter = todoData.pendingRateAsAccepter ?? [];

    const todoCount =
        pendingConfirm.length +
        inProgress.length +
        pendingRateAsPublisher.length +
        pendingRateAsAccepter.length;
    const totalCount = todoCount + unreadCount;

    // 标记通知为已读
    const handleMarkNotificationRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            refresh();
        } catch (err) {
            toast.error(err?.message || '标记通知已读失败');
        }
    };

    // 标记所有通知为已读
    const handleMarkAllRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            toast.success('已全部标记为已读');
            refresh();
        } catch (err) {
            toast.error(err?.message || '标记全部已读失败');
        }
    };

    // 根据通知类型决定去向
    const handleNotificationClick = (notification) => {
        if (notification.type === 'RATING_RECEIVED') {
            setSelectedNotification(notification);
            setShowRatingDetail(true);
            if (!notification.isRead) handleMarkNotificationRead(notification.id);
            return;
        }

        if (TASK_NOTIFICATION_TYPES.includes(notification.type) && notification.relatedId != null) {
            if (!notification.isRead) handleMarkNotificationRead(notification.id);
            setIsOpen(false);
            navigate(`/taskhall/${notification.relatedId}`);
            return;
        }

        setSelectedNotification(notification);
        setShowRatingDetail(true);
        if (!notification.isRead) handleMarkNotificationRead(notification.id);
    };

    // 确认任务完成
    const handleConfirmTask = async (taskId) => {
        try {
            const result = await taskCompletionAPI.confirmTaskCompletion(taskId);
            if (result.code === 200) {
                toast.success('任务确认完成');
                refresh();
            } else {
                toast.error(result.msg || '操作失败');
            }
        } catch (err) {
            toast.error(err?.message || '操作失败，请稍后重试');
        }
    };

    // 标记任务为待确认
    const handleMarkCompleted = async (taskId) => {
        try {
            const result = await taskCompletionAPI.markTaskAsPendingConfirm(taskId);
            if (result.code === 200) {
                toast.success('已标记为待确认，等待发布人确认');
                refresh();
            } else {
                toast.error(result.msg || '操作失败');
            }
        } catch (err) {
            toast.error(err?.message || '操作失败，请稍后重试');
        }
    };

    // 打开评价弹窗
    const handleOpenRating = (task, type) => {
        setRatingTask(task);
        setRatingType(type);
        setShowRatingModal(true);
    };

    // 提交评价
    const handleSubmitRating = async (taskId, rating, comment) => {
        try {
            const result = ratingType === 'publisher_to_accepter'
                ? await taskRatingAPI.rateAccepter(taskId, { rating, comment })
                : await taskRatingAPI.ratePublisher(taskId, { rating, comment });

            if (result.code === 200) {
                toast.success('评价成功');
                setShowRatingModal(false);
                refresh();
            } else {
                toast.error(result.msg || '评价失败');
            }
        } catch (err) {
            toast.error(err?.message || '评价失败，请稍后重试');
        }
    };

    const actionButtonClass =
        'w-full px-3 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition disabled:opacity-50';
    const secondaryButtonClass =
        'w-full px-3 py-2 border border-brand text-brand text-sm font-bold hover:bg-brand-soft transition';

    return (
        <>
            {/* 固定按钮 */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="打开我的待办"
                className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-brand hover:bg-brand-hover text-white shadow-lg border border-brand-hover transition cursor-pointer"
            >
                <div className="relative flex flex-col items-center justify-center h-full">
                    <ClipboardList size={24} />
                    {totalCount > 0 && (
                        <span className="absolute -top-3 -right-3 bg-red-600 text-white text-[10px] font-bold min-w-5 h-5 px-1 flex items-center justify-center">
                            {totalCount}
                        </span>
                    )}
                </div>
            </button>

            {/* 待办面板 */}
            {isOpen && (
                <div className="fixed bottom-24 right-8 z-50 bg-white shadow-2xl w-96 max-h-[600px] overflow-hidden border border-line">
                    {/* 标题栏 */}
                    <div className="bg-brand text-white px-5 py-4 flex items-center justify-between">
                        <h3 className="text-lg font-bold">我的待办</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            aria-label="关闭"
                            className="hover:bg-brand-hover p-1 transition cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Tab 切换 */}
                    <div className="flex border-b border-line">
                        <button
                            onClick={() => setActiveTab('todo')}
                            className={`flex-1 px-4 py-3 text-sm font-bold transition cursor-pointer ${
                                activeTab === 'todo'
                                    ? 'border-b-2 border-brand text-brand'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            我的待办 {todoCount > 0 && `(${todoCount})`}
                        </button>
                        <button
                            onClick={() => setActiveTab('notification')}
                            className={`flex-1 px-4 py-3 text-sm font-bold transition cursor-pointer ${
                                activeTab === 'notification'
                                    ? 'border-b-2 border-brand text-brand'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            通知中心 {unreadCount > 0 && `(${unreadCount})`}
                        </button>
                    </div>

                    {/* 内容区域 */}
                    <div className="overflow-y-auto max-h-[520px]">
                        {activeTab === 'todo' ? (
                            loading ? (
                                <div className="p-8 text-center text-sm text-muted">加载中…</div>
                            ) : todoCount === 0 ? (
                                <div className="p-8 text-center text-sm text-muted">
                                    <CheckCircle size={40} className="mx-auto mb-3 text-gray-300" />
                                    暂无待办事项
                                </div>
                            ) : (
                                <div>
                                    {/* 待确认 */}
                                    {pendingConfirm.length > 0 && (
                                        <div className="border-b border-line">
                                            <div className="px-4 py-3 bg-brand-soft flex items-center gap-2">
                                                <Clock size={16} className="text-brand" />
                                                <span className="font-bold text-brand text-sm">
                                                    待确认（{pendingConfirm.length}）
                                                </span>
                                            </div>
                                            {pendingConfirm.map((task) => (
                                                <div key={task.id} className="px-4 py-3 border-b border-line hover:bg-canvas">
                                                    <div className="font-bold text-sm mb-1">{task.title}</div>
                                                    <div className="text-xs text-muted mb-2">
                                                        接单人：{task.accepterStuId || '未填写'}
                                                    </div>
                                                    <button onClick={() => handleConfirmTask(task.id)} className={actionButtonClass}>
                                                        确认完成
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 进行中 */}
                                    {inProgress.length > 0 && (
                                        <div className="border-b border-line">
                                            <div className="px-4 py-3 bg-brand-soft flex items-center gap-2">
                                                <Clock size={16} className="text-brand" />
                                                <span className="font-bold text-brand text-sm">
                                                    进行中（{inProgress.length}）
                                                </span>
                                            </div>
                                            {inProgress.map((task) => (
                                                <div key={task.id} className="px-4 py-3 border-b border-line hover:bg-canvas">
                                                    <div className="font-bold text-sm mb-1">{task.title}</div>
                                                    <div className="text-xs text-muted mb-2">报酬：{task.price}</div>
                                                    {task.acceptanceStatus === 0 && (
                                                        <button onClick={() => handleMarkCompleted(task.id)} className={secondaryButtonClass}>
                                                            标记为待确认
                                                        </button>
                                                    )}
                                                    {task.acceptanceStatus === 1 && (
                                                        <div className="text-xs text-brand text-center py-2">
                                                            等待发布人确认
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 待评价（发布人评价接单人） */}
                                    {pendingRateAsPublisher.length > 0 && (
                                        <div className="border-b border-line">
                                            <div className="px-4 py-3 bg-brand-soft flex items-center gap-2">
                                                <Star size={16} className="text-brand" />
                                                <span className="font-bold text-brand text-sm">
                                                    待评价（{pendingRateAsPublisher.length}）
                                                </span>
                                            </div>
                                            {pendingRateAsPublisher.map((task) => (
                                                <div key={task.id} className="px-4 py-3 border-b border-line hover:bg-canvas">
                                                    <div className="font-bold text-sm mb-1">{task.title}</div>
                                                    <div className="text-xs text-muted mb-2">
                                                        接单人：{task.accepterStuId || '未填写'}
                                                    </div>
                                                    <button
                                                        onClick={() => handleOpenRating(task, 'publisher_to_accepter')}
                                                        className={actionButtonClass}
                                                    >
                                                        评价接单人
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 待评价（接单人评价发布人） */}
                                    {pendingRateAsAccepter.length > 0 && (
                                        <div>
                                            <div className="px-4 py-3 bg-brand-soft flex items-center gap-2">
                                                <Star size={16} className="text-brand" />
                                                <span className="font-bold text-brand text-sm">
                                                    待评价（{pendingRateAsAccepter.length}）
                                                </span>
                                            </div>
                                            {pendingRateAsAccepter.map((task) => (
                                                <div key={task.id} className="px-4 py-3 border-b border-line hover:bg-canvas">
                                                    <div className="font-bold text-sm mb-1">{task.title}</div>
                                                    <div className="text-xs text-muted mb-2">
                                                        发布人：{task.publisherStuId || '未填写'}
                                                    </div>
                                                    <button
                                                        onClick={() => handleOpenRating(task, 'accepter_to_publisher')}
                                                        className={actionButtonClass}
                                                    >
                                                        评价发布人
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )
                        ) : (
                            <div className="p-4">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllRead}
                                        className="w-full mb-3 px-3 py-2 bg-brand-soft text-brand text-sm font-bold border border-line hover:bg-brand hover:text-white transition cursor-pointer"
                                    >
                                        全部标记为已读
                                    </button>
                                )}

                                {loading ? (
                                    <div className="p-8 text-center text-sm text-muted">加载中…</div>
                                ) : notifications.length === 0 ? (
                                    <div className="text-center text-sm text-muted py-8">
                                        <Bell size={40} className="mx-auto mb-3 text-gray-300" />
                                        暂无通知
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {notifications.map((notif) => (
                                            <div
                                                key={notif.id}
                                                className={`p-3 border transition cursor-pointer hover:border-brand ${
                                                    notif.isRead
                                                        ? 'bg-white border-line'
                                                        : 'bg-brand-soft border-brand'
                                                }`}
                                                onClick={() => handleNotificationClick(notif)}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-sm mb-1 flex items-center gap-2">
                                                            {!notif.isRead && (
                                                                <span className="inline-block w-2 h-2 bg-brand shrink-0" />
                                                            )}
                                                            <span className="truncate">{notif.title}</span>
                                                        </div>
                                                        {notif.content && (
                                                            <div className="text-xs text-muted mb-1 line-clamp-2 whitespace-pre-wrap">
                                                                {notif.content}
                                                            </div>
                                                        )}
                                                        <div className="text-[11px] text-gray-400">
                                                            {formatDateTime(notif.createdAt)}
                                                        </div>
                                                    </div>
                                                    <Bell size={16} className="text-brand shrink-0" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 评价弹窗 */}
            <RatingModal
                visible={showRatingModal}
                task={ratingTask}
                ratingType={ratingType}
                onClose={() => setShowRatingModal(false)}
                onSubmit={handleSubmitRating}
            />

            {/* 通知详情 / 评价详情弹窗 */}
            <RatingDetailModal
                visible={showRatingDetail}
                notification={selectedNotification}
                onClose={() => {
                    setShowRatingDetail(false);
                    setSelectedNotification(null);
                }}
            />
        </>
    );
}
