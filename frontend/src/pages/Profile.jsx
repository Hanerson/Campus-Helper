import { useRef, useState } from 'react';
import {
    CheckCircle,
    Clock,
    FileText,
    Flame,
    GraduationCap,
    Loader2,
    Lock,
    LogOut,
    Mail,
    MapPin,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { profileAPI, taskPublisherAPI, taskCompletionAPI } from '../services/api';
import useApi from '../hooks/useApi';
import AppHeader from '../components/AppHeader';
import Avatar from '../components/ui/Avatar';
import Dialog from '../components/ui/Dialog';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Pagination from '../components/ui/Pagination';
import StatusPill from '../components/ui/StatusPill';
import { useToast } from '../components/ui/useToast';
import { formatDateTime, formatPrice } from '../utils/format';

const PAGE_SIZE = 5;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const INPUT_CLASS =
    'w-full border border-line bg-white px-3 py-2.5 text-ink disabled:bg-canvas disabled:text-muted focus:outline-none focus:border-brand';

function CategoryBadge({ category }) {
    return (
        <span className="bg-brand-soft text-brand border border-line px-2 py-0.5 text-[10px] font-bold">
            {category}
        </span>
    );
}

function UrgentBadge() {
    return (
        <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 text-[10px] font-bold flex items-center gap-1">
            <Flame size={10} /> 加急
        </span>
    );
}

/* 编辑名片：以 profile.stuId 作为 key 渲染，初始状态只创建一次。 */
function ProfileForm({ profile, onSaved }) {
    const toast = useToast();
    const buildForm = () => ({
        nickname: profile.nickname || '',
        contactWex: profile.contactWex || '',
        campus: profile.campus || '',
        department: profile.department || '',
        bio: profile.bio || '',
    });
    const [saved, setSaved] = useState(buildForm);
    const [form, setForm] = useState(buildForm);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const dirty = JSON.stringify(form) !== JSON.stringify(saved);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCancel = () => {
        setForm(saved);
        setEditing(false);
    };

    const handleSave = async () => {
        if (saving) return;
        if (!form.nickname.trim()) {
            toast.error('请填写昵称');
            return;
        }
        setSaving(true);
        const next = {
            nickname: form.nickname.trim(),
            contactWex: form.contactWex.trim(),
            campus: form.campus.trim(),
            department: form.department.trim(),
            bio: form.bio.trim(),
        };
        try {
            await profileAPI.updateProfile({ stuId: profile.stuId, ...next });
            setSaved(next);
            setForm(next);
            setEditing(false);
            toast.success('个人资料更新成功');
            onSaved();
        } catch (err) {
            toast.error(err?.message || '保存失败，请稍后重试');
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-line">
                <div>
                    <h3 className="text-base font-bold text-ink">公开名片</h3>
                    <p className="text-xs text-muted mt-1">这些信息会展示在你发布的任务中，方便同学了解你。</p>
                </div>
                {editing ? (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="px-4 py-2 border border-line bg-white text-xs font-bold text-muted hover:bg-canvas transition disabled:opacity-50"
                        >
                            取消
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || !dirty}
                            className="px-4 py-2 bg-brand text-white text-xs font-bold hover:bg-brand-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? '保存中…' : '保存修改'}
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="flex items-center gap-2 px-4 py-2 border border-brand text-brand text-xs font-bold hover:bg-brand-soft transition"
                    >
                        <FileText size={14} /> 编辑资料
                    </button>
                )}
            </div>

            <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block font-bold mb-1.5" htmlFor="nickname">昵称</label>
                        <input
                            id="nickname"
                            type="text"
                            name="nickname"
                            disabled={!editing}
                            value={form.nickname}
                            onChange={handleChange}
                            className={INPUT_CLASS}
                        />
                    </div>
                    <div>
                        <label className="block font-bold mb-1.5" htmlFor="contactWex">联系微信（仅接单同学可见）</label>
                        <input
                            id="contactWex"
                            type="text"
                            name="contactWex"
                            disabled={!editing}
                            value={form.contactWex}
                            onChange={handleChange}
                            className={INPUT_CLASS}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block font-bold mb-1.5" htmlFor="campus">常驻校区</label>
                        <input
                            id="campus"
                            type="text"
                            name="campus"
                            disabled={!editing}
                            value={form.campus}
                            onChange={handleChange}
                            className={INPUT_CLASS}
                        />
                    </div>
                    <div>
                        <label className="block font-bold mb-1.5" htmlFor="department">就读院系</label>
                        <input
                            id="department"
                            type="text"
                            name="department"
                            disabled={!editing}
                            value={form.department}
                            onChange={handleChange}
                            className={INPUT_CLASS}
                        />
                    </div>
                </div>

                <div>
                    <label className="block font-bold mb-1.5" htmlFor="bio">个人简介</label>
                    <textarea
                        id="bio"
                        name="bio"
                        rows="3"
                        disabled={!editing}
                        value={form.bio}
                        onChange={handleChange}
                        className={`${INPUT_CLASS} resize-none leading-relaxed`}
                    />
                </div>
            </div>

            {editing && dirty && (
                <p className="text-[11px] text-muted">有未保存的修改。</p>
            )}
        </section>
    );
}

export default function Profile() {
    const navigate = useNavigate();
    const toast = useToast();
    const avatarInputRef = useRef(null);

    const [pageNum, setPageNum] = useState(1);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [actingId, setActingId] = useState(null);
    const [revokeTask, setRevokeTask] = useState(null);
    const [logoutOpen, setLogoutOpen] = useState(false);

    const profileApi = useApi(() => profileAPI.getProfile(), []);
    const tasksApi = useApi(
        () => taskPublisherAPI.getMyTasks({ pageNum, pageSize: PAGE_SIZE }),
        [pageNum],
    );
    const remindersApi = useApi(() => taskCompletionAPI.getLoginReminders(), []);

    const profile = profileApi.data?.data ?? null;
    const tasks = tasksApi.data?.data?.list ?? [];
    const total = tasksApi.data?.data?.total ?? 0;
    const totalPages = Math.ceil(total / PAGE_SIZE);
    const reminders = remindersApi.data?.data ?? null;
    const pendingConfirmTasks = reminders?.pendingConfirmTasks ?? [];
    const acceptedTasks = reminders?.acceptedTasks ?? [];

    const handleAvatarChange = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            toast.error('请选择图片文件');
            return;
        }
        if (file.size > MAX_AVATAR_BYTES) {
            toast.error('头像图片不能超过 5MB');
            return;
        }
        setUploadingAvatar(true);
        try {
            const result = await profileAPI.uploadAvatar(file);
            if (!result?.data) throw new Error('头像上传失败，请重试');
            toast.success('头像上传成功');
            profileApi.reload();
        } catch (err) {
            toast.error(err?.message || '头像上传失败，请重试');
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleLogout = () => {
        setLogoutOpen(false);
        localStorage.clear();
        navigate('/login');
    };

    const handleConfirmTask = async (taskId) => {
        if (actingId) return;
        setActingId(taskId);
        try {
            const result = await taskCompletionAPI.confirmTaskCompletion(taskId);
            const payload = result?.data ?? {};
            if (payload.success === false) throw new Error(payload.message || '确认失败');
            toast.success(
                payload.scoreEarned != null
                    ? `任务确认完成，接单人获得 ${payload.scoreEarned} 积分`
                    : (payload.message || '任务确认完成'),
            );
            remindersApi.reload();
            profileApi.reload();
            tasksApi.reload();
        } catch (err) {
            toast.error(err?.message || '确认失败，请稍后重试');
        } finally {
            setActingId(null);
        }
    };

    const handleMarkCompleted = async (taskId) => {
        if (actingId) return;
        setActingId(taskId);
        try {
            const result = await taskCompletionAPI.markTaskAsPendingConfirm(taskId);
            const payload = result?.data ?? {};
            if (payload.success === false) throw new Error(payload.message || '操作失败');
            toast.success(payload.message || '已标记为待确认，等待发布人确认');
            remindersApi.reload();
        } catch (err) {
            toast.error(err?.message || '操作失败，请稍后重试');
        } finally {
            setActingId(null);
        }
    };

    const handleRevoke = async () => {
        if (!revokeTask || actingId) return;
        const task = revokeTask;
        setActingId(task.id);
        try {
            await taskPublisherAPI.deleteTask(task.id);
            toast.success('任务已撤销');
            setRevokeTask(null);
            if (tasks.length === 1 && pageNum > 1) {
                setPageNum((page) => page - 1);
            } else {
                tasksApi.reload();
            }
            remindersApi.reload();
        } catch (err) {
            toast.error(err?.message || '撤销失败，请稍后重试');
        } finally {
            setActingId(null);
        }
    };

    if (profileApi.loading) {
        return (
            <div className="min-h-screen bg-canvas text-ink font-sans">
                <AppHeader title="个人中心" backTo="/dashboard" />
                <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
                    <div className="border border-line bg-white p-20 flex flex-col items-center justify-center gap-3 text-sm text-muted">
                        <Loader2 className="animate-spin text-brand" size={24} />
                        正在加载个人资料…
                    </div>
                </main>
            </div>
        );
    }

    if (profileApi.error) {
        return (
            <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
                <AppHeader title="个人中心" backTo="/dashboard" />
                <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
                    <div className="border border-line bg-white shadow-sm">
                        <ErrorState
                            message={profileApi.error.message || '个人资料加载失败'}
                            onRetry={profileApi.reload}
                        />
                    </div>
                </main>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
                <AppHeader title="个人中心" backTo="/dashboard" />
                <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
                    <div className="border border-line bg-white shadow-sm">
                        <EmptyState
                            title="未获取到个人资料"
                            hint="请稍后重试，或重新登录后再试。"
                            action={
                                <button
                                    type="button"
                                    onClick={profileApi.reload}
                                    className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                                >
                                    重新加载
                                </button>
                            }
                        />
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
            <AppHeader title="个人中心" backTo="/dashboard" />

            <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-7xl mx-auto">
                <div className="grid grid-cols-12 border border-line bg-white divide-y divide-line lg:divide-y-0 lg:divide-x shadow-sm">
                    {/* 左侧：身份名片 */}
                    <aside className="col-span-12 lg:col-span-4 p-6 md:p-8 bg-canvas space-y-6">
                        <div className="flex flex-col items-center text-center pb-6 border-b border-line">
                            <button
                                type="button"
                                onClick={() => avatarInputRef.current.click()}
                                disabled={uploadingAvatar}
                                aria-label="更换头像"
                                className="relative border border-brand bg-white hover:opacity-90 transition disabled:cursor-wait"
                            >
                                <Avatar
                                    stuId={profile.stuId}
                                    nickname={profile.nickname}
                                    src={profile.avatarUrl}
                                    size={96}
                                />
                                {uploadingAvatar && (
                                    <span className="absolute inset-0 bg-ink/60 text-white text-[11px] flex items-center justify-center">
                                        上传中…
                                    </span>
                                )}
                            </button>
                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                            <h2 className="text-xl font-bold mt-4">{profile.nickname}</h2>
                            <p className="text-muted text-xs mt-1 font-mono">学号：{profile.stuId}</p>
                            <p className="text-[11px] text-muted mt-1">点击头像可以更换</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-center">
                            <div className="border border-line bg-white p-3">
                                <div className="text-[11px] text-muted">平台积分</div>
                                <div className="text-xl font-black text-brand mt-1">{profile.score ?? 0}</div>
                            </div>
                            <div className="border border-line bg-white p-3">
                                <div className="text-[11px] text-muted">完成互助</div>
                                <div className="text-xl font-black text-brand mt-1">{profile.tasksCompleted ?? 0} 次</div>
                            </div>
                        </div>

                        <div className="space-y-3 text-xs text-ink">
                            <div className="flex items-center gap-3">
                                <GraduationCap size={16} className="text-brand" />
                                院系：{profile.department || '未指定'}
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin size={16} className="text-brand" />
                                常驻校区：{profile.campus || '未指定'}
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail size={16} className="text-brand" />
                                邮箱：{profile.stuId ? `${profile.stuId}@nju.edu.cn` : '未设置'}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-line space-y-3">
                            <h3 className="text-xs font-bold text-muted flex items-center gap-2">
                                <Lock size={14} /> 账号与安全
                            </h3>
                            <div className="border border-line bg-white p-3 text-xs flex justify-between items-center">
                                <span className="text-muted">实名认证</span>
                                <span className="font-bold text-ink">南大统一身份认证</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setLogoutOpen(true)}
                                className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 transition"
                            >
                                <LogOut size={14} /> 退出登录
                            </button>
                        </div>
                    </aside>

                    {/* 右侧：资料编辑与任务面板 */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col divide-y divide-line">
                        <ProfileForm key={profile.stuId} profile={profile} onSaved={profileApi.reload} />

                        {remindersApi.loading && (
                            <div className="px-6 md:px-8 py-4 text-xs text-muted flex items-center gap-2">
                                <Loader2 className="animate-spin text-brand" size={14} />
                                正在加载待处理任务…
                            </div>
                        )}

                        {remindersApi.error && (
                            <div className="px-6 md:px-8 py-4 flex items-center justify-between gap-4 text-xs">
                                <span className="text-red-600">
                                    {remindersApi.error.message || '待处理任务加载失败'}
                                </span>
                                <button
                                    type="button"
                                    onClick={remindersApi.reload}
                                    className="px-3 py-1.5 border border-line bg-white font-bold text-ink hover:bg-brand-soft transition"
                                >
                                    重试
                                </button>
                            </div>
                        )}

                        {/* 待确认完成的任务（作为发布人） */}
                        {pendingConfirmTasks.length > 0 && (
                            <section className="p-6 md:p-8 space-y-4">
                                <div className="space-y-1">
                                    <h3 className="text-base font-bold text-ink flex items-center gap-2">
                                        <CheckCircle size={18} className="text-brand" />
                                        待确认完成的任务（{pendingConfirmTasks.length}）
                                    </h3>
                                    <p className="text-xs text-muted">接单人已标记完成，确认后将为对方结算积分。</p>
                                </div>

                                <div className="space-y-3">
                                    {pendingConfirmTasks.map((task) => (
                                        <div key={task.id} className="border border-line p-4 space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {Number(task.isUrgent) === 1 && <UrgentBadge />}
                                                <CategoryBadge category={task.category} />
                                                <span className="text-xs font-bold text-brand font-mono">{formatPrice(task.price)}</span>
                                                <StatusPill status={task.completionStatus} />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/taskhall/${task.id}`)}
                                                className="text-sm font-bold text-ink hover:text-brand transition text-left"
                                            >
                                                {task.title}
                                            </button>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                                                <span>接单人：{task.accepterStuId || '未填写'}</span>
                                                <span className="flex items-center gap-1">
                                                    <MapPin size={12} /> {task.location || '未填写'}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock size={12} /> 截止：{formatDateTime(task.endTime)}
                                                </span>
                                            </div>
                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => handleConfirmTask(task.id)}
                                                    disabled={Boolean(actingId)}
                                                    className="px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {actingId === task.id ? '处理中…' : '确认完成'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* 我接受的任务（作为接单人） */}
                        {acceptedTasks.length > 0 && (
                            <section className="p-6 md:p-8 space-y-4">
                                <div className="space-y-1">
                                    <h3 className="text-base font-bold text-ink flex items-center gap-2">
                                        <Clock size={18} className="text-brand" />
                                        我接受的任务（{acceptedTasks.length}）
                                    </h3>
                                    <p className="text-xs text-muted">完成后请点击「标记完成」，等待发布人确认。</p>
                                </div>

                                <div className="space-y-3">
                                    {acceptedTasks.map((task) => {
                                        const isPendingConfirm = Number(task.acceptanceStatus) === 1;
                                        return (
                                            <div key={task.id} className="border border-line p-4 space-y-2">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {Number(task.isUrgent) === 1 && <UrgentBadge />}
                                                    <CategoryBadge category={task.category} />
                                                    <span className="text-xs font-bold text-brand font-mono">{formatPrice(task.price)}</span>
                                                    {isPendingConfirm ? (
                                                        <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 text-[10px] font-bold">
                                                            待确认
                                                        </span>
                                                    ) : (
                                                        <span className="bg-brand-soft text-brand border border-line px-2 py-0.5 text-[10px] font-bold">
                                                            进行中
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/taskhall/${task.id}`)}
                                                    className="text-sm font-bold text-ink hover:text-brand transition text-left"
                                                >
                                                    {task.title}
                                                </button>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                                                    <span>发布人：{task.publisherStuId || '未填写'}</span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={12} /> {task.location || '未填写'}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={12} /> 截止：{formatDateTime(task.endTime)}
                                                    </span>
                                                </div>
                                                {!isPendingConfirm && (
                                                    <div className="flex justify-end">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleMarkCompleted(task.id)}
                                                            disabled={Boolean(actingId)}
                                                            className="px-4 py-2 border border-brand text-brand text-sm font-bold hover:bg-brand-soft transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {actingId === task.id ? '处理中…' : '标记完成'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        {/* 我发布的任务 */}
                        <section className="p-6 md:p-8 space-y-4 flex-1">
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                                <h3 className="text-base font-bold text-ink flex items-center gap-2">
                                    <FileText size={18} className="text-brand" />
                                    我发布的任务（{total}）
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => navigate('/taskpublisher')}
                                    className="px-4 py-2 bg-brand text-white text-xs font-bold hover:bg-brand-hover transition"
                                >
                                    + 发布新任务
                                </button>
                            </div>

                            {tasksApi.loading ? (
                                <div className="py-12 text-center text-xs text-muted flex items-center justify-center gap-2">
                                    <Loader2 className="animate-spin text-brand" size={14} />
                                    正在加载我发布的任务…
                                </div>
                            ) : tasksApi.error ? (
                                <ErrorState
                                    message={tasksApi.error.message || '我发布的任务加载失败'}
                                    onRetry={tasksApi.reload}
                                />
                            ) : tasks.length === 0 ? (
                                <EmptyState
                                    title="还没有发布过任务"
                                    hint="发布一个互助任务，让同学来帮你。"
                                    action={
                                        <button
                                            type="button"
                                            onClick={() => navigate('/taskpublisher')}
                                            className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                                        >
                                            发布任务
                                        </button>
                                    }
                                />
                            ) : (
                                <div className="border-t border-line divide-y divide-line">
                                    {tasks.map((task) => {
                                        const editable = Number(task.completionStatus) === 0;
                                        return (
                                            <div
                                                key={task.id}
                                                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                            >
                                                <div className="space-y-1.5 max-w-xl">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {Number(task.isUrgent) === 1 && <UrgentBadge />}
                                                        <CategoryBadge category={task.category} />
                                                        <span className="text-xs font-bold text-brand font-mono">{formatPrice(task.price)}</span>
                                                        <StatusPill status={task.completionStatus} />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/taskhall/${task.id}`)}
                                                        className="text-sm font-bold text-ink hover:text-brand transition text-left"
                                                    >
                                                        {task.title}
                                                    </button>
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                                                        <span className="flex items-center gap-1">
                                                            <MapPin size={12} /> {task.location || '未填写'}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={12} /> 截止：{formatDateTime(task.endTime)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 self-end sm:self-center">
                                                    {editable && (
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/taskpublisher/${task.id}`)}
                                                            className="px-3 py-1.5 border border-line bg-white text-xs font-bold text-ink hover:bg-brand-soft transition"
                                                        >
                                                            编辑
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/taskhall/${task.id}`)}
                                                        className="px-3 py-1.5 border border-line bg-white text-xs font-bold text-muted hover:bg-brand-soft transition"
                                                    >
                                                        查看详情
                                                    </button>
                                                    {editable && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setRevokeTask(task)}
                                                            disabled={Boolean(actingId)}
                                                            className="px-3 py-1.5 border border-red-200 bg-white text-xs font-bold text-red-700 hover:bg-red-50 transition disabled:opacity-50"
                                                        >
                                                            撤销任务
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <Pagination page={pageNum} totalPages={totalPages} onChange={setPageNum} />
                        </section>
                    </div>
                </div>
            </main>

            <Dialog
                open={Boolean(revokeTask)}
                title="撤销任务"
                description={
                    revokeTask
                        ? `确定要撤销任务「${revokeTask.title}」吗？撤销后任务将不再展示，且无法恢复。`
                        : ''
                }
                tone="danger"
                confirmText={actingId ? '撤销中…' : '撤销任务'}
                cancelText="取消"
                onConfirm={handleRevoke}
                onCancel={() => setRevokeTask(null)}
            />

            <Dialog
                open={logoutOpen}
                title="退出登录"
                description="确定要退出当前账号吗？"
                confirmText="退出登录"
                cancelText="取消"
                onConfirm={handleLogout}
                onCancel={() => setLogoutOpen(false)}
            />
        </div>
    );
}
