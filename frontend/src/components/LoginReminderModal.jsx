import React, { useState } from 'react';
import { X, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { taskCompletionAPI } from '../services/api';

/**
 * 登录提醒弹窗组件
 * @param {Object} props
 * @param {boolean} props.visible - 是否显示弹窗
 * @param {Object} props.reminders - 提醒数据
 * @param {Function} props.onClose - 关闭回调
 * @param {Function} props.onConfirm - 确认完成后的回调
 */
const LoginReminderModal = ({ visible, reminders, onClose, onConfirm }) => {
    const [confirmingTasks, setConfirmingTasks] = useState(new Set());

    if (!visible || !reminders) return null;

    const { pendingConfirmTasks = [], acceptedTasks = [] } = reminders;
    const hasPendingConfirm = pendingConfirmTasks.length > 0;
    const hasAcceptedTasks = acceptedTasks.length > 0;

    // 如果没有需要提醒的任务，不显示弹窗
    if (!hasPendingConfirm && !hasAcceptedTasks) {
        return null;
    }

    // 处理确认任务完成
    const handleConfirmCompletion = async (taskId) => {
        if (confirmingTasks.has(taskId)) return;

        try {
            setConfirmingTasks(prev => new Set([...prev, taskId]));
            
            const result = await taskCompletionAPI.confirmTaskCompletion(taskId);
            
            if (result.code === 200 && result.data.success) {
                alert(`任务完成确认成功！接单人获得 ${result.data.scoreEarned} 积分`);
                
                // 从列表中移除该任务
                if (onConfirm) {
                    onConfirm(taskId);
                }
            } else {
                alert(result.msg || '确认失败');
            }
        } catch (error) {
            console.error('确认任务完成失败:', error);
        } finally {
            setConfirmingTasks(prev => {
                const newSet = new Set(prev);
                newSet.delete(taskId);
                return newSet;
            });
        }
    };

    // 处理标记任务为待确认
    const handleMarkCompleted = async (taskId) => {
        try {
            const result = await taskCompletionAPI.markTaskAsPendingConfirm(taskId);
            
            if (result.code === 200 && result.data.success) {
                alert('已标记为待确认，等待发布人确认');
                
                if (onConfirm) {
                    onConfirm(taskId);
                }
            } else {
                alert(result.msg || '操作失败');
            }
        } catch (error) {
            console.error('标记任务失败:', error);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
                {/* 头部 */}
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-purple-50 to-blue-50">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="text-purple-600" size={24} />
                        <h2 className="text-xl font-bold text-gray-800">任务提醒</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* 内容区域 */}
                <div className="overflow-y-auto max-h-[calc(80vh-140px)] p-6 space-y-6">
                    {/* 待确认完成的任务（作为发布人） */}
                    {hasPendingConfirm && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <CheckCircle className="text-green-600" size={20} />
                                <h3 className="font-bold text-gray-800">
                                    待确认完成的任务 ({pendingConfirmTasks.length})
                                </h3>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">
                                以下任务的接单人已标记完成，请确认后为他们结算积分
                            </p>
                            
                            <div className="space-y-3">
                                {pendingConfirmTasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-bold text-gray-800">{task.title}</h4>
                                                    {task.isUrgent === 1 && (
                                                        <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded">
                                                            紧急
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                    {task.description}
                                                </p>
                                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                                    <span>报酬: <span className="font-bold text-purple-600">{task.price}</span></span>
                                                    <span>地点: {task.location}</span>
                                                </div>
                                            </div>
                                            
                                            <button
                                                onClick={() => handleConfirmCompletion(task.id)}
                                                disabled={confirmingTasks.has(task.id)}
                                                className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                            >
                                                {confirmingTasks.has(task.id) ? '处理中...' : '确认完成'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 进行中的任务（作为接单人） */}
                    {hasAcceptedTasks && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Clock className="text-blue-600" size={20} />
                                <h3 className="font-bold text-gray-800">
                                    您正在进行中的任务 ({acceptedTasks.length})
                                </h3>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">
                                完成后请点击"标记完成"，等待发布人确认
                            </p>
                            
                            <div className="space-y-3">
                                {acceptedTasks.map((task) => {
                                    const isPendingConfirm = task.acceptanceStatus === 1;
                                    
                                    return (
                                        <div
                                            key={task.id}
                                            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-bold text-gray-800">{task.title}</h4>
                                                        {isPendingConfirm ? (
                                                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded">
                                                                待确认
                                                            </span>
                                                        ) : (
                                                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                                                                进行中
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                        {task.description}
                                                    </p>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span>报酬: <span className="font-bold text-purple-600">{task.price}</span></span>
                                                        <span>地点: {task.location}</span>
                                                    </div>
                                                </div>
                                                
                                                {!isPendingConfirm && (
                                                    <button
                                                        onClick={() => handleMarkCompleted(task.id)}
                                                        className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 transition-colors whitespace-nowrap"
                                                    >
                                                        标记完成
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* 底部 */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-600 text-white font-bold rounded hover:bg-gray-700 transition-colors"
                    >
                        关闭
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginReminderModal;
