import React from 'react';
import { X, Star } from 'lucide-react';

/**
 * 评价详情弹窗
 */
export default function RatingDetailModal({ visible, notification, onClose }) {
    if (!visible || !notification) return null;

    // 解析通知内容
    const parseContent = (content) => {
        const lines = content.split('\n');
        const ratingLine = lines.find(line => line.includes('评分:'));
        const commentLine = lines.find(line => line.includes('评价内容:'));
        
        const rating = ratingLine ? parseInt(ratingLine.match(/\d+/)?.[0] || '0') : 0;
        const comment = commentLine ? commentLine.replace('评价内容: ', '') : '';
        
        return { rating, comment };
    };

    const { rating, comment } = parseContent(notification.content);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                {/* 标题栏 */}
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h3 className="text-lg font-bold text-gray-800">评价详情</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* 内容区域 */}
                <div className="px-6 py-6">
                    {/* 评价人信息 */}
                    <div className="mb-4">
                        <div className="text-sm text-gray-500 mb-1">评价人</div>
                        <div className="font-medium">{notification.senderStuId}</div>
                    </div>

                    {/* 评分 */}
                    <div className="mb-4">
                        <div className="text-sm text-gray-500 mb-2">评分</div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center">
                                {[...Array(10)].map((_, index) => (
                                    <Star
                                        key={index}
                                        size={20}
                                        className={index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                                    />
                                ))}
                            </div>
                            <span className="text-lg font-bold text-purple-600">{rating}/10</span>
                        </div>
                    </div>

                    {/* 评价内容 */}
                    <div className="mb-4">
                        <div className="text-sm text-gray-500 mb-2">评价内容</div>
                        <div className="p-4 bg-gray-50 rounded-lg text-gray-700 whitespace-pre-wrap">
                            {comment || '无'}
                        </div>
                    </div>

                    {/* 评价时间 */}
                    <div className="text-xs text-gray-400">
                        评价时间: {new Date(notification.createdAt).toLocaleString('zh-CN')}
                    </div>
                </div>

                {/* 底部按钮 */}
                <div className="px-6 py-4 border-t bg-gray-50 rounded-b-lg">
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition cursor-pointer"
                    >
                        关闭
                    </button>
                </div>
            </div>
        </div>
    );
}
