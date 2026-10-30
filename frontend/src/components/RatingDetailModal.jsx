import { Star } from 'lucide-react';
import Dialog from './ui/Dialog';
import { formatDateTime } from '../utils/format';

// 只从评价类通知里读取评分；读不到就返回 null，不凭空补齐。
const parseRating = (content) => {
    if (!content) return null;
    const match = String(content).match(/评分[：:]\s*(\d{1,2})/);
    if (!match) return null;
    const value = Number(match[1]);
    return value >= 1 && value <= 10 ? value : null;
};

/**
 * 通知详情弹窗。评价类通知展示评分，其余通知只展示标题、内容与时间。
 */
export default function RatingDetailModal({ visible, notification, onClose }) {
    if (!visible || !notification) return null;

    const isRating = notification.type === 'RATING_RECEIVED';
    const rating = isRating ? parseRating(notification.content) : null;

    return (
        <Dialog
            open
            title={rating != null ? '评价详情' : '通知详情'}
            cancelText="关闭"
            onCancel={onClose}
        >
            <div className="space-y-4">
                <div className="text-sm font-bold text-ink">{notification.title}</div>

                {rating != null && (
                    <div>
                        <div className="text-sm text-muted mb-2">评分</div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center">
                                {Array.from({ length: 10 }, (_, index) => (
                                    <Star
                                        key={index}
                                        size={18}
                                        className={index < rating ? 'text-amber-400 fill-current' : 'text-gray-300'}
                                    />
                                ))}
                            </div>
                            <span className="text-lg font-black text-brand">{rating}/10</span>
                        </div>
                    </div>
                )}

                {notification.content && (
                    <div>
                        <div className="text-sm text-muted mb-2">内容</div>
                        <div className="p-4 bg-canvas border border-line text-sm text-ink whitespace-pre-wrap">
                            {notification.content}
                        </div>
                    </div>
                )}

                <div className="text-xs text-gray-400">
                    时间：{formatDateTime(notification.createdAt)}
                </div>
            </div>
        </Dialog>
    );
}
