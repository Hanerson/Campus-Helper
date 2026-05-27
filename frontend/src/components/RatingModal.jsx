import React, { useState } from 'react';
import { X, Star } from 'lucide-react';

/**
 * 评价弹窗组件
 * @param {boolean} visible - 是否显示
 * @param {object} task - 任务信息
 * @param {string} ratingType - 评价类型: 'publisher_to_accepter' 或 'accepter_to_publisher'
 * @param {function} onClose - 关闭回调
 * @param {function} onSubmit - 提交回调
 */
export default function RatingModal({ visible, task, ratingType, onClose, onSubmit }) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [hoverRating, setHoverRating] = useState(0);

    if (!visible || !task) return null;

    const handleSubmit = () => {
        if (rating < 1 || rating > 10) {
            alert('评分必须在1-10之间');
            return;
        }
        onSubmit(task.id, rating, comment);
    };

    const getTitle = () => {
        if (ratingType === 'publisher_to_accepter') {
            return `评价接单人: ${task.accepterStuId}`;
        } else {
            return `评价发布人: ${task.publisherStuId}`;
        }
    };

    const getSubtitle = () => {
        if (ratingType === 'publisher_to_accepter') {
            return `任务: ${task.title}`;
        } else {
            return `任务: ${task.title}`;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
                {/* 标题栏 */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">{getTitle()}</h3>
                        <p className="text-sm text-gray-500 mt-1">{getSubtitle()}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* 评分区域 */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        评分 (1-10分)
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                            <button
                                key={num}
                                type="button"
                                onClick={() => setRating(num)}
                                onMouseEnter={() => setHoverRating(num)}
                                onMouseLeave={() => setHoverRating(0)}
                                className={`
                                    w-12 h-12 rounded-lg font-semibold text-lg transition-all cursor-pointer
                                    ${(hoverRating ? num <= hoverRating : num <= rating)
                                        ? 'bg-purple-600 text-white shadow-lg scale-110'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }
                                `}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                        当前评分: <span className="font-bold text-purple-600 text-lg">{rating}</span> 分
                    </div>
                </div>

                {/* 评价内容 */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        评价内容 (可选)
                    </label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="分享您对本次任务的评价..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    />
                </div>

                {/* 按钮区域 */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition cursor-pointer"
                    >
                        取消
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition cursor-pointer font-semibold"
                    >
                        提交评价
                    </button>
                </div>
            </div>
        </div>
    );
}
