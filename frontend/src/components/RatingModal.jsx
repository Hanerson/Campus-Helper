import { useState } from 'react';
import RatingScale from './ui/RatingScale';
import Dialog from './ui/Dialog';
import { useToast } from './ui/useToast';

/**
 * 评价表单。以 task.id 作为 key 渲染，切换任务时重新初始化。
 */
function RatingForm({ task, ratingType, onClose, onSubmit }) {
    const toast = useToast();
    const [rating, setRating] = useState(8);
    const [comment, setComment] = useState('');

    const title = ratingType === 'publisher_to_accepter'
        ? `评价接单人${task.accepterStuId ? `：${task.accepterStuId}` : ''}`
        : `评价发布人${task.publisherStuId ? `：${task.publisherStuId}` : ''}`;

    const handleSubmit = () => {
        if (rating < 1 || rating > 10) {
            toast.error('评分需在 1-10 分之间');
            return;
        }
        onSubmit(task.id, rating, comment);
    };

    return (
        <Dialog
            open
            title={title}
            confirmText="提交评价"
            cancelText="取消"
            onConfirm={handleSubmit}
            onCancel={onClose}
        >
            <div className="space-y-5">
                <p className="text-sm text-muted">任务：{task.title}</p>

                <div>
                    <div className="block text-sm font-bold text-ink mb-2">评分（1-10 分）</div>
                    <RatingScale value={rating} onChange={setRating} />
                    <div className="mt-2 text-xs text-muted">
                        当前评分：<span className="font-bold text-brand">{rating}</span> 分
                    </div>
                </div>

                <div>
                    <label htmlFor="rating-comment" className="block text-sm font-bold text-ink mb-2">
                        评价内容（可选）
                    </label>
                    <textarea
                        id="rating-comment"
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        placeholder="说说这次互助的感受…"
                        rows={4}
                        className="w-full px-3 py-2.5 border border-line bg-white text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand resize-none"
                    />
                </div>
            </div>
        </Dialog>
    );
}

/**
 * 评价弹窗组件
 * @param {boolean} visible - 是否显示
 * @param {object} task - 任务信息
 * @param {string} ratingType - 评价类型: 'publisher_to_accepter' 或 'accepter_to_publisher'
 * @param {function} onClose - 关闭回调
 * @param {function} onSubmit - 提交回调 onSubmit(taskId, rating, comment)
 */
export default function RatingModal({ visible, task, ratingType, onClose, onSubmit }) {
    if (!visible || !task) return null;
    return (
        <RatingForm
            key={task.id}
            task={task}
            ratingType={ratingType}
            onClose={onClose}
            onSubmit={onSubmit}
        />
    );
}
