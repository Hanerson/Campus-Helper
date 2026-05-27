import React, { useState, useEffect } from 'react';
import { ClipboardList, CheckCircle, Clock, Star, X, Bell } from 'lucide-react';
import { taskCompletionAPI, taskRatingAPI, notificationAPI } from '../services/api';
import RatingModal from './RatingModal';
import RatingDetailModal from './RatingDetailModal';

/**
 * 我的待办组件 - 固定在页面右下角
 */
export default function TodoList() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('todo'); // 'todo' or 'notification'
    const [todoData, setTodoData] = useState({
        pendingConfirm: [],
        inProgress: [],
        pendingRateAsPublisher: [],
        pendingRateAsAccepter: []
    });
    const [loading, setLoading] = useState(false);
    
    // 通知列表
    const [notifications, setNotifications] = useState([]);
    
    // 通知数量
    const [unreadCount, setUnreadCount] = useState(0);

    // 评价弹窗状态
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [ratingTask, setRatingTask] = useState(null);
    const [ratingType, setRatingType] = useState('');
    
    // 评价详情弹窗状态
    const [showRatingDetail, setShowRatingDetail] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);

    // 获取待办列表
    const fetchTodoList = async () => {
        try {
            setLoading(true);
            const result = await taskCompletionAPI.getTodoList();
            if (result.code === 200 && result.data) {
                setTodoData(result.data);
            }
        } catch (err) {
            console.error('获取待办列表失败', err);
        } finally {
            setLoading(false);
        }
    };
    
    // 获取未读通知数量
    const fetchUnreadCount = async () => {
        try {
            const result = await notificationAPI.getUnreadCount();
            if (result.code === 200 && result.data) {
                setUnreadCount(result.data.unreadCount || 0);
            }
        } catch (err) {
            console.error('获取未读通知失败', err);
        }
    };
    
    // 获取通知列表
    const fetchNotifications = async () => {
        try {
            const result = await notificationAPI.getNotifications();
            if (result.code === 200 && result.data) {
                setNotifications(result.data);
            }
        } catch (err) {
            console.error('获取通知列表失败', err);
        }
    };
    
    // 标记通知为已读
    const handleMarkNotificationRead = async (id) => {
        try {
            const result = await notificationAPI.markAsRead(id);
            if (result.code === 200) {
                fetchNotifications();
                fetchUnreadCount();
            }
        } catch (err) {
            console.error('标记通知已读失败', err);
        }
    };
    
    // 标记所有通知为已读
    const handleMarkAllRead = async () => {
        try {
            const result = await notificationAPI.markAllAsRead();
            if (result.code === 200) {
                fetchNotifications();
                fetchUnreadCount();
            }
        } catch (err) {
            console.error('标记所有通知已读失败', err);
        }
    };
    
    // 点击查看评价详情
    const handleViewRatingDetail = (notification) => {
        setSelectedNotification(notification);
        setShowRatingDetail(true);
        
        // 如果未读，标记为已读
        if (!notification.isRead) {
            handleMarkNotificationRead(notification.id);
        }
    };

    // 打开时加载数据
    useEffect(() => {
        if (isOpen) {
            fetchTodoList();
            fetchUnreadCount();
            if (activeTab === 'notification') {
                fetchNotifications();
            }
        }
    }, [isOpen, activeTab]);

    // 计算总待办数（包含未读通知）
    const getTotalCount = () => {
        return (
            todoData.pendingConfirm.length +
            todoData.inProgress.length +
            todoData.pendingRateAsPublisher.length +
            todoData.pendingRateAsAccepter.length +
            unreadCount
        );
    };

    // 确认任务完成
    const handleConfirmTask = async (taskId) => {
        try {
            const result = await taskCompletionAPI.confirmTaskCompletion(taskId);
            if (result.code === 200) {
                alert('任务确认完成！');
                fetchTodoList(); // 刷新列表
            } else {
                alert(result.msg || '操作失败');
            }
        } catch (err) {
            console.error('确认任务失败', err);
            alert('操作失败');
        }
    };

    // 标记任务为待确认
    const handleMarkCompleted = async (taskId) => {
        try {
            const result = await taskCompletionAPI.markTaskAsPendingConfirm(taskId);
            if (result.code === 200) {
                alert('已标记为待确认，等待发布人确认');
                fetchTodoList(); // 刷新列表
            } else {
                alert(result.msg || '操作失败');
            }
        } catch (err) {
            console.error('标记任务失败', err);
            alert('操作失败');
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
            let result;
            if (ratingType === 'publisher_to_accepter') {
                result = await taskRatingAPI.rateAccepter(taskId, { rating, comment });
            } else {
                result = await taskRatingAPI.ratePublisher(taskId, { rating, comment });
            }

            if (result.code === 200) {
                alert('评价成功！');
                setShowRatingModal(false);
                fetchTodoList(); // 刷新列表
            } else {
                alert(result.msg || '评价失败');
            }
        } catch (err) {
            console.error('评价失败', err);
            alert('评价失败');
        }
    };

    const totalCount = getTotalCount();

    return (
        <>
            {/* 固定按钮 */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-8 right-8 z-50 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg transition-all duration-300 cursor-pointer"
                style={{ width: '64px', height: '64px' }}
            >
                <div className="flex flex-col items-center justify-center">
                    <ClipboardList size={24} />
                    {totalCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {totalCount}
                        </span>
                    )}
                </div>
            </button>

            {/* 待办面板 */}
            {isOpen && (
                <div className="fixed bottom-24 right-8 z-50 bg-white rounded-lg shadow-2xl w-96 max-h-[600px] overflow-hidden">
                    {/* 标题栏 */}
                    <div className="bg-purple-600 text-white px-6 py-4 flex items-center justify-between">
                        <h3 className="text-lg font-bold">我的待办</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="hover:bg-purple-700 p-1 rounded transition cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Tab 切换 */}
                    <div className="flex border-b">
                        <button
                            onClick={() => setActiveTab('todo')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition cursor-pointer ${
                                activeTab === 'todo'
                                    ? 'border-b-2 border-purple-600 text-purple-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            我的待办 {totalCount > 0 && `(${totalCount})`}
                        </button>
                        <button
                            onClick={() => setActiveTab('notification')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition cursor-pointer ${
                                activeTab === 'notification'
                                    ? 'border-b-2 border-purple-600 text-purple-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            通知中心 {unreadCount > 0 && `(${unreadCount})`}
                        </button>
                    </div>

                    {/* 内容区域 */}
                    <div className="overflow-y-auto max-h-[520px]">
                        {activeTab === 'todo' ? (
                            <>
                                {loading ? (
                                    <div className="p-8 text-center text-gray-500">加载中...</div>
                                ) : totalCount === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        <CheckCircle size={48} className="mx-auto mb-4 text-gray-300" />
                                        <p>暂无待办事项</p>
                                    </div>
                                ) : (
                                    <div>
                                        {/* 待确认 */}
                                        {todoData.pendingConfirm.length > 0 && (
                                            <div className="border-b">
                                                <div className="px-4 py-3 bg-orange-50 flex items-center gap-2">
                                                    <Clock size={16} className="text-orange-600" />
                                                    <span className="font-semibold text-orange-800">
                                                        待确认 ({todoData.pendingConfirm.length})
                                                    </span>
                                                </div>
                                                {todoData.pendingConfirm.map(task => (
                                                    <div key={task.id} className="px-4 py-3 border-b hover:bg-gray-50">
                                                        <div className="font-medium text-sm mb-2">{task.title}</div>
                                                        <div className="text-xs text-gray-500 mb-2">
                                                            接单人: {task.accepterStuId}
                                                        </div>
                                                        <button
                                                            onClick={() => handleConfirmTask(task.id)}
                                                            className="w-full px-3 py-2 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 transition cursor-pointer"
                                                        >
                                                            确认完成
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* 进行中 */}
                                        {todoData.inProgress.length > 0 && (
                                            <div className="border-b">
                                                <div className="px-4 py-3 bg-blue-50 flex items-center gap-2">
                                                    <Clock size={16} className="text-blue-600" />
                                                    <span className="font-semibold text-blue-800">
                                                        进行中 ({todoData.inProgress.length})
                                                    </span>
                                                </div>
                                                {todoData.inProgress.map(task => (
                                                    <div key={task.id} className="px-4 py-3 border-b hover:bg-gray-50">
                                                        <div className="font-medium text-sm mb-2">{task.title}</div>
                                                        <div className="text-xs text-gray-500 mb-2">
                                                            报酬: {task.price}
                                                        </div>
                                                        {task.acceptanceStatus === 0 && (
                                                            <button
                                                                onClick={() => handleMarkCompleted(task.id)}
                                                                className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition cursor-pointer"
                                                            >
                                                                标记为待确认
                                                            </button>
                                                        )}
                                                        {task.acceptanceStatus === 1 && (
                                                            <div className="text-xs text-orange-600 text-center py-2">
                                                                等待发布人确认
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* 待评价(发布) */}
                                        {todoData.pendingRateAsPublisher.length > 0 && (
                                            <div className="border-b">
                                                <div className="px-4 py-3 bg-green-50 flex items-center gap-2">
                                                    <Star size={16} className="text-green-600" />
                                                    <span className="font-semibold text-green-800">
                                                        待评价 ({todoData.pendingRateAsPublisher.length})
                                                    </span>
                                                </div>
                                                {todoData.pendingRateAsPublisher.map(task => (
                                                    <div key={task.id} className="px-4 py-3 border-b hover:bg-gray-50">
                                                        <div className="font-medium text-sm mb-2">{task.title}</div>
                                                        <div className="text-xs text-gray-500 mb-2">
                                                            接单人: {task.accepterStuId}
                                                        </div>
                                                        <button
                                                            onClick={() => handleOpenRating(task, 'publisher_to_accepter')}
                                                            className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition cursor-pointer"
                                                        >
                                                            评价接单人
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* 待评价(接受) */}
                                        {todoData.pendingRateAsAccepter.length > 0 && (
                                            <div>
                                                <div className="px-4 py-3 bg-pink-50 flex items-center gap-2">
                                                    <Star size={16} className="text-pink-600" />
                                                    <span className="font-semibold text-pink-800">
                                                        待评价 ({todoData.pendingRateAsAccepter.length})
                                                    </span>
                                                </div>
                                                {todoData.pendingRateAsAccepter.map(task => (
                                                    <div key={task.id} className="px-4 py-3 border-b hover:bg-gray-50">
                                                        <div className="font-medium text-sm mb-2">{task.title}</div>
                                                        <div className="text-xs text-gray-500 mb-2">
                                                            发布人: {task.publisherStuId}
                                                        </div>
                                                        <button
                                                            onClick={() => handleOpenRating(task, 'accepter_to_publisher')}
                                                            className="w-full px-3 py-2 bg-pink-600 text-white text-sm rounded hover:bg-pink-700 transition cursor-pointer"
                                                        >
                                                            评价发布人
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                {/* 通知列表 */}
                                <div className="p-4">
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={handleMarkAllRead}
                                            className="w-full mb-3 px-3 py-2 bg-purple-100 text-purple-600 text-sm rounded hover:bg-purple-200 transition cursor-pointer"
                                        >
                                            全部标记为已读
                                        </button>
                                    )}
                                    
                                    {notifications.length === 0 ? (
                                        <div className="text-center text-gray-500 py-8">
                                            <Bell size={48} className="mx-auto mb-4 text-gray-300" />
                                            <p>暂无通知</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {notifications.map(notif => (
                                                <div
                                                    key={notif.id}
                                                    className={`p-3 rounded-lg border transition cursor-pointer hover:shadow-md ${
                                                        notif.isRead
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-blue-50 border-blue-200'
                                                    }`}
                                                    onClick={() => handleViewRatingDetail(notif)}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-medium text-sm mb-1">
                                                                {!notif.isRead && (
                                                                    <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                                                                )}
                                                                {notif.title}
                                                            </div>
                                                            <div className="text-xs text-gray-600 mb-1 whitespace-pre-line">
                                                                {notif.content.split('\n').slice(0, 2).join('\n')}
                                                            </div>
                                                            <div className="text-xs text-gray-400">
                                                                {new Date(notif.createdAt).toLocaleString('zh-CN')}
                                                            </div>
                                                        </div>
                                                        <div className="ml-2 text-purple-600">
                                                            <Star size={16} />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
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
            
            {/* 评价详情弹窗 */}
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
