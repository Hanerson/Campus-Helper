import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Clock,
    DollarSign,
    Flame,
    HelpCircle,
    Image as ImageIcon,
    Loader2,
    Mail,
    MapPin,
    Tag,
    Upload,
    X,
} from 'lucide-react';
import { taskAPI, taskPublisherAPI } from '../services/api';
import useApi from '../hooks/useApi';
import AppHeader from '../components/AppHeader';
import Dialog from '../components/ui/Dialog';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { useToast } from '../components/ui/useToast';
import { CATEGORIES } from '../constants/categories';
import { resolveMediaUrl } from '../utils/media';

const MAX_IMAGES = 9;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const INPUT_CLASS =
    'w-full border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand transition';
const LABEL_CLASS = 'block font-bold text-ink';

// 后端把任务图片存成 JSON 字符串；也兼容已经解析好的数组。
function parseImages(raw) {
    if (Array.isArray(raw)) return raw;
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// 把后端的报酬字符串转成数字输入框可直接编辑的值。
function priceToInput(price) {
    if (price == null || price === '' || price === 0 || price === '0' || price === '免费') return '0';
    const cleaned = String(price).replace(/[^\d.]/g, '');
    return cleaned === '' ? '0' : cleaned;
}

// 把 datetime-local 的 T 换成空格并补秒，交给后端。
function toDateTimePayload(value) {
    return value ? `${value.replace('T', ' ')}:00` : null;
}

function toForm(task) {
    if (!task) {
        return {
            title: '',
            description: '',
            location: '',
            price: '',
            category: CATEGORIES[0],
            isUrgent: 0,
            contactInfo: '',
            requirementDetail: '',
            startTime: '',
            endTime: '',
            images: [],
        };
    }
    return {
        title: task.title || '',
        description: task.description || '',
        location: task.location || '',
        price: priceToInput(task.price),
        category: CATEGORIES.includes(task.category) ? task.category : '其他事务',
        isUrgent: Number(task.isUrgent) === 1 ? 1 : 0,
        contactInfo: task.contactInfo || '',
        requirementDetail: task.requirementDetail || '',
        startTime: task.startTime ? String(task.startTime).replace(' ', 'T').slice(0, 16) : '',
        endTime: task.endTime ? String(task.endTime).replace(' ', 'T').slice(0, 16) : '',
        images: parseImages(task.images),
    };
}

function PageShell({ title, backTo, children }) {
    return (
        <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
            <AppHeader title={title} backTo={backTo} />
            <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-4xl mx-auto">
                {children}
            </main>
        </div>
    );
}

/* 编辑模式先加载任务，再决定是否允许渲染表单。 */
function EditTaskLoader({ id }) {
    const navigate = useNavigate();
    const toast = useToast();
    const gatedRef = useRef(false);
    const { data, loading, error, reload } = useApi(() => taskAPI.getTaskDetail(id), [id]);
    const task = data?.data ?? null;

    useEffect(() => {
        if (!task || Number(task.completionStatus) === 0 || gatedRef.current) return;
        gatedRef.current = true;
        toast.error('任务已被接单，无法编辑');
        navigate('/profile', { replace: true });
    }, [task, toast, navigate]);

    if (loading) {
        return (
            <PageShell title="编辑任务" backTo="/profile">
                <div className="border border-line bg-white p-20 flex flex-col items-center justify-center gap-3 text-sm text-muted shadow-sm">
                    <Loader2 className="animate-spin text-brand" size={24} />
                    正在加载任务信息…
                </div>
            </PageShell>
        );
    }

    if (error) {
        return (
            <PageShell title="编辑任务" backTo="/profile">
                <div className="border border-line bg-white shadow-sm">
                    <ErrorState message={error.message || '任务信息加载失败'} onRetry={reload} />
                </div>
            </PageShell>
        );
    }

    if (!task) {
        return (
            <PageShell title="编辑任务" backTo="/profile">
                <div className="border border-line bg-white shadow-sm">
                    <EmptyState
                        title="任务不存在"
                        hint="这个任务可能已被撤销或删除。"
                        action={
                            <button
                                type="button"
                                onClick={() => navigate('/profile')}
                                className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                            >
                                返回个人中心
                            </button>
                        }
                    />
                </div>
            </PageShell>
        );
    }

    if (Number(task.completionStatus) !== 0) {
        return (
            <PageShell title="编辑任务" backTo="/profile">
                <div className="border border-line bg-white shadow-sm">
                    <EmptyState
                        title="任务已被接单，无法编辑"
                        hint="只有待接单状态的任务可以修改。"
                        action={
                            <button
                                type="button"
                                onClick={() => navigate('/profile')}
                                className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                            >
                                返回个人中心
                            </button>
                        }
                    />
                </div>
            </PageShell>
        );
    }

    return <PublisherForm key={id} id={id} initialTask={task} isEditMode />;
}

function PublisherForm({ id, initialTask, isEditMode }) {
    const navigate = useNavigate();
    const toast = useToast();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState(() => toForm(initialTask));
    const [snapshot] = useState(() => JSON.stringify(toForm(initialTask)));
    const [errors, setErrors] = useState({});
    const [uploadError, setUploadError] = useState('');
    const [uploadingImages, setUploadingImages] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const dirty = JSON.stringify(form) !== snapshot;
    const timeError =
        form.startTime && form.endTime && form.endTime <= form.startTime
            ? '截止时间必须晚于开始时间'
            : '';

    useEffect(() => {
        if (!dirty) return undefined;
        const handler = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [dirty]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => {
            if (!prev[name]) return prev;
            const next = { ...prev };
            delete next[name];
            return next;
        });
    };

    const toggleUrgent = () => {
        setForm((prev) => ({ ...prev, isUrgent: prev.isUrgent === 1 ? 0 : 1 }));
    };

    const handleImageSelect = async (event) => {
        const files = Array.from(event.target.files || []);
        event.target.value = '';
        if (files.length === 0) return;

        if (form.images.length + files.length > MAX_IMAGES) {
            const message = `最多只能上传 ${MAX_IMAGES} 张图片`;
            setUploadError(message);
            toast.error(message);
            return;
        }
        if (files.some((file) => !file.type.startsWith('image/'))) {
            const message = '只能上传图片文件';
            setUploadError(message);
            toast.error(message);
            return;
        }
        if (files.some((file) => file.size > MAX_IMAGE_BYTES)) {
            const message = '单张图片不能超过 5MB';
            setUploadError(message);
            toast.error(message);
            return;
        }

        setUploadError('');
        setUploadingImages(true);
        try {
            const result = await taskPublisherAPI.uploadTaskImages(files);
            const urls = Array.isArray(result?.data) ? result.data : [];
            if (urls.length === 0) throw new Error('图片上传失败，请重试');
            setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
            toast.success(`成功上传 ${urls.length} 张图片`);
        } catch (err) {
            // 已经上传成功的图片仍保留在预览中。
            const message = err?.message || '图片上传失败，请重试';
            setUploadError(message);
            toast.error(message);
        } finally {
            setUploadingImages(false);
        }
    };

    const removeImage = (index) => {
        setForm((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
    };

    const validate = () => {
        const next = {};
        if (!form.title.trim()) next.title = '请填写互助任务标题';
        if (!form.description.trim()) next.description = '请简要描述任务内容';
        if (!form.location.trim()) next.location = '请指定明确的交付/接头地点';
        if (form.price === '') next.price = '请设定互助报酬数额';
        else if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
            next.price = '报酬金额需为不小于 0 的数字';
        }
        if (!form.contactInfo.trim()) next.contactInfo = '请填写联系方式，方便接单同学与你联系';
        if (!form.endTime) next.endTime = '请选择截止时间';
        if (form.startTime && form.endTime && form.endTime <= form.startTime) {
            next.endTime = '截止时间必须晚于开始时间';
        }
        return next;
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const next = validate();
        setErrors(next);
        const firstError = Object.values(next)[0];
        if (firstError) {
            toast.error(firstError);
            return;
        }
        setConfirmOpen(true);
    };

    const doSubmit = async () => {
        if (submitting) return;
        setConfirmOpen(false);
        setSubmitting(true);

        const numericPrice = Number(form.price);
        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            location: form.location.trim(),
            // 0 元存成「免费」，其余提供纯数字字符串，由展示层补 ￥。
            price: numericPrice === 0 ? '免费' : String(numericPrice),
            category: form.category,
            isUrgent: form.isUrgent,
            contactInfo: form.contactInfo.trim(),
            requirementDetail: form.requirementDetail.trim(),
            startTime: toDateTimePayload(form.startTime),
            endTime: toDateTimePayload(form.endTime),
            images: form.images.length > 0 ? JSON.stringify(form.images) : null,
        };

        try {
            const result = isEditMode
                ? await taskPublisherAPI.updateTask(id, payload)
                : await taskPublisherAPI.publishTask(payload);
            if (result?.code === 200) {
                toast.success(isEditMode ? '任务更新成功' : '任务发布成功');
                navigate('/profile');
            } else {
                toast.error(result?.msg || (isEditMode ? '更新失败，请稍后重试' : '发布失败，请稍后重试'));
            }
        } catch (err) {
            toast.error(err?.message || (isEditMode ? '更新失败，请稍后重试' : '发布失败，请稍后重试'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
            <AppHeader title={isEditMode ? '编辑任务' : '发布任务'} backTo={isEditMode ? '/profile' : '/dashboard'} />

            <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-4xl mx-auto">
                <div className="border border-line bg-white shadow-sm">
                    <div className="p-6 md:p-8 border-b border-line bg-canvas flex items-start justify-between gap-4 flex-wrap">
                        <div className="space-y-1">
                            <h2 className="text-base font-bold text-ink">
                                {isEditMode ? '修改任务信息' : '填写任务信息'}
                            </h2>
                            <p className="text-xs text-muted">
                                带 <span className="text-red-600">*</span> 的为必填项，请如实填写，方便接单同学了解任务内容。
                            </p>
                        </div>
                        {isEditMode && (
                            <span className="bg-brand-soft text-brand border border-line px-2.5 py-1 text-[11px] font-mono font-bold">
                                任务编号：{id}
                            </span>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-7 text-sm">
                        {/* 标题 */}
                        <div className="space-y-2">
                            <label className={LABEL_CLASS} htmlFor="title">
                                任务标题 <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="title"
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="例如：仙林校区代取实验模型零件 / 帮打印编译原理实验报告"
                                className={INPUT_CLASS}
                            />
                            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
                        </div>

                        {/* 分类与加急 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={LABEL_CLASS} htmlFor="category">任务分类</label>
                                <select
                                    id="category"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    className={`${INPUT_CLASS} cursor-pointer`}
                                >
                                    {CATEGORIES.map((category) => (
                                        <option key={category} value={category}>{category}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <span className={LABEL_CLASS}>加急设置</span>
                                <button
                                    type="button"
                                    onClick={toggleUrgent}
                                    aria-pressed={form.isUrgent === 1}
                                    className={`w-full border px-4 py-3 text-sm flex items-center justify-between transition ${
                                        form.isUrgent === 1
                                            ? 'border-red-200 bg-red-50 text-red-700 font-bold'
                                            : 'border-line bg-white text-muted hover:bg-canvas'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <Flame size={16} className={form.isUrgent === 1 ? 'text-red-600' : 'text-muted'} />
                                        标记为加急任务
                                    </span>
                                    <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                                        form.isUrgent === 1
                                            ? 'border-red-300 bg-white text-red-700'
                                            : 'border-line bg-canvas text-muted'
                                    }`}>
                                        {form.isUrgent === 1 ? '已开启' : '未开启'}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* 描述 */}
                        <div className="space-y-2">
                            <label className={LABEL_CLASS} htmlFor="description">
                                任务描述 <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows="5"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="请清晰说明你需要同学协助的具体内容和步骤。信息越清楚，接单越快。"
                                className={`${INPUT_CLASS} leading-relaxed resize-none`}
                            />
                            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
                        </div>

                        {/* 地点与报酬 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="location">
                                    <MapPin size={15} className="text-brand" />
                                    交付/接头地点 <span className="text-red-600">*</span>
                                </label>
                                <input
                                    id="location"
                                    type="text"
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    placeholder="例如：计算机系馆 A 区 302 / 鼓楼校区物理楼大厅"
                                    className={INPUT_CLASS}
                                />
                                {errors.location && <p className="text-xs text-red-600">{errors.location}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="price">
                                    <DollarSign size={15} className="text-brand" />
                                    互助报酬（元） <span className="text-red-600">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-muted font-bold">￥</span>
                                    <input
                                        id="price"
                                        type="number"
                                        name="price"
                                        min="0"
                                        step="1"
                                        value={form.price}
                                        onChange={handleChange}
                                        placeholder="15"
                                        className={`${INPUT_CLASS} pl-8 font-mono`}
                                    />
                                </div>
                                <p className="text-[11px] text-muted">填 0 表示免费互助。</p>
                                {errors.price && <p className="text-xs text-red-600">{errors.price}</p>}
                            </div>
                        </div>

                        {/* 时间 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="startTime">
                                    <Clock size={15} className="text-muted" />
                                    期望开始时间（可选）
                                </label>
                                <input
                                    id="startTime"
                                    type="datetime-local"
                                    name="startTime"
                                    value={form.startTime}
                                    onChange={handleChange}
                                    className={`${INPUT_CLASS} font-mono`}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="endTime">
                                    <Clock size={15} className="text-red-600" />
                                    截止时间
                                </label>
                                <input
                                    id="endTime"
                                    type="datetime-local"
                                    name="endTime"
                                    value={form.endTime}
                                    onChange={handleChange}
                                    className={`${INPUT_CLASS} font-mono`}
                                />
                                {timeError && <p className="text-xs text-red-600">{timeError}</p>}
                            </div>
                        </div>

                        {/* 联系方式 */}
                        <div className="space-y-2">
                            <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="contactInfo">
                                <Mail size={15} className="text-brand" />
                                联系方式（微信/电话） <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="contactInfo"
                                type="text"
                                name="contactInfo"
                                value={form.contactInfo}
                                onChange={handleChange}
                                placeholder="例如：微信号 nju_helper / 手机号 13800001234"
                                className={INPUT_CLASS}
                            />
                            <p className="text-[11px] text-muted">接单后，接单同学可以在任务详情中看到此信息。</p>
                            {errors.contactInfo && <p className="text-xs text-red-600">{errors.contactInfo}</p>}
                        </div>

                        {/* 具体要求 */}
                        <div className="space-y-2">
                            <label className={`${LABEL_CLASS} flex items-center gap-1.5`} htmlFor="requirementDetail">
                                <Tag size={15} className="text-muted" />
                                具体要求（选填）
                            </label>
                            <input
                                id="requirementDetail"
                                type="text"
                                name="requirementDetail"
                                value={form.requirementDetail}
                                onChange={handleChange}
                                placeholder="例如：请携带防震气泡膜 / 报告需双面打印"
                                className={INPUT_CLASS}
                            />
                        </div>

                        {/* 图片 */}
                        <div className="space-y-4">
                            <span className={`${LABEL_CLASS} flex items-center gap-1.5`}>
                                <ImageIcon size={15} className="text-muted" />
                                任务图片（选填，最多 {MAX_IMAGES} 张）
                            </span>

                            {form.images.length > 0 && (
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                    {form.images.map((url, index) => (
                                        <div key={`${url}-${index}`} className="relative group aspect-square border border-line overflow-hidden bg-canvas">
                                            <img
                                                src={resolveMediaUrl(url)}
                                                alt={`任务图片 ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-1 right-1 w-6 h-6 bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-red-700"
                                                aria-label={`移除第 ${index + 1} 张图片`}
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current.click()}
                                    disabled={uploadingImages || form.images.length >= MAX_IMAGES}
                                    className="flex items-center gap-2 px-5 py-3 border border-line bg-white text-sm font-bold text-brand hover:bg-brand-soft disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {uploadingImages ? (
                                        <>
                                            <Loader2 className="animate-spin text-brand" size={16} />
                                            正在上传…
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={16} className="text-brand" />
                                            上传图片
                                        </>
                                    )}
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageSelect}
                                    className="hidden"
                                />
                                <div className="flex-1 pt-1 text-[11px] text-muted leading-relaxed">
                                    <p>支持 JPG、PNG、GIF 等常见格式，单张不超过 5MB。</p>
                                    {form.images.length > 0 && (
                                        <p className="mt-1 font-bold text-brand">
                                            已上传 {form.images.length} / {MAX_IMAGES} 张
                                        </p>
                                    )}
                                </div>
                            </div>
                            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
                        </div>

                        {/* 提交 */}
                        <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-6">
                            <div className="flex items-start gap-2 text-[11px] text-muted bg-canvas p-4 border border-line flex-1">
                                <HelpCircle size={14} className="shrink-0 text-muted mt-0.5" />
                                <span className="leading-relaxed">
                                    发布前请再次确认任务内容、时间和报酬；发布后可以在个人中心管理这个任务。
                                </span>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full sm:w-auto px-10 py-4 bg-brand text-white font-bold tracking-widest hover:bg-brand-hover disabled:opacity-50 transition min-w-[200px] text-center flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={16} />
                                        提交中…
                                    </>
                                ) : (
                                    isEditMode ? '保存修改' : '发布任务'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            <Dialog
                open={confirmOpen}
                title={isEditMode ? '确认更新任务' : '确认发布任务'}
                description={
                    isEditMode
                        ? '确认保存对任务内容的修改吗？'
                        : '确认发布这个任务吗？发布后同学们可以在任务大厅看到它。'
                }
                confirmText={isEditMode ? '确认更新' : '确认发布'}
                cancelText="再想想"
                onConfirm={doSubmit}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}

export default function TaskPublisher() {
    const { id } = useParams();
    if (id) return <EditTaskLoader id={id} />;
    return <PublisherForm key="new" initialTask={null} isEditMode={false} />;
}
