import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  FileText,
  Flame,
  Images,
  Loader2,
  MapPin,
  PhoneCall,
  Tag,
  User,
} from 'lucide-react';
import { taskAPI, taskCompletionAPI } from '../services/api';
import useApi from '../hooks/useApi';
import AppHeader from '../components/AppHeader';
import Dialog from '../components/ui/Dialog';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import StatusPill from '../components/ui/StatusPill';
import { useToast } from '../components/ui/useToast';
import { formatDateTime, formatPrice } from '../utils/format';
import { resolveMediaUrl } from '../utils/media';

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

const DIALOGS = {
  accept: {
    title: '确认接单',
    description: '接单后该任务会进入进行中状态，请在约定时间内完成并与发布人保持联系。',
    confirmText: '确认接单',
    tone: 'default',
  },
  complete: {
    title: '标记为已完成',
    description: '标记后任务会等待发布人确认完成，请确认你已按约定完成全部内容。',
    confirmText: '标记完成',
    tone: 'default',
  },
  withdraw: {
    title: '取消接单',
    description: '取消后任务会重新回到任务大厅，本次接单记录将结束。',
    confirmText: '取消接单',
    tone: 'danger',
  },
  confirm: {
    title: '确认任务完成',
    description: '确认后任务进入评价阶段，接单方将获得相应积分。',
    confirmText: '确认完成',
    tone: 'default',
  },
};

const PRIMARY_BUTTON =
  'w-full py-3 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition disabled:bg-line disabled:text-muted disabled:cursor-not-allowed';
const DANGER_BUTTON =
  'w-full py-3 bg-white border border-red-200 text-red-700 text-sm font-bold hover:bg-red-50 transition disabled:opacity-60 disabled:cursor-not-allowed';

function mutedHint(text) {
  return (
    <p className="text-sm text-muted bg-canvas border border-line px-4 py-3">{text}</p>
  );
}

export default function TaskDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const toast = useToast();
  const [dialog, setDialog] = useState(null);
  const [pending, setPending] = useState(false);

  const { data, loading, error, reload } = useApi(
    () => taskAPI.getTaskDetail(id),
    [id],
  );

  const task = data?.data ?? null;

  const runAction = async (request, successText) => {
    if (pending) return;
    setDialog(null);
    setPending(true);
    try {
      const result = await request();
      const payload = result?.data ?? {};
      toast.success(successText(payload));
      reload();
    } catch (err) {
      const code = Number(err?.code) || Number(err?.status);
      toast.error(err?.message || '操作失败，请稍后重试');
      if (code === 409) reload();
    } finally {
      setPending(false);
    }
  };

  const handleConfirm = () => {
    if (!task) return;
    const taskId = task.id;
    if (dialog === 'accept') {
      runAction(() => taskAPI.acceptTask(taskId), (payload) => payload?.message || '接单成功');
    } else if (dialog === 'complete') {
      runAction(
        () => taskCompletionAPI.markTaskAsPendingConfirm(taskId),
        (payload) => payload?.message || '已标记为待确认',
      );
    } else if (dialog === 'withdraw') {
      runAction(() => taskAPI.withdrawTask(taskId), (payload) => payload?.message || '已取消接单');
    } else if (dialog === 'confirm') {
      runAction(
        () => taskCompletionAPI.confirmTaskCompletion(taskId),
        (payload) => (
          payload?.scoreEarned != null
            ? `已确认完成，接单方获得 ${payload.scoreEarned} 积分`
            : (payload?.message || '已确认完成')
        ),
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
        <AppHeader title="任务详情" backTo="/taskhall" />
        <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
          <div className="border border-line bg-white p-20 flex flex-col items-center justify-center gap-3 text-sm text-muted">
            <Loader2 className="animate-spin text-brand" size={24} />
            正在加载任务详情…
          </div>
        </main>
      </div>
    );
  }

  const notFound = error && (Number(error.code) === 404 || Number(error.status) === 404);

  if (notFound) {
    return (
      <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
        <AppHeader title="任务详情" backTo="/taskhall" />
        <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
          <div className="border border-line bg-white shadow-sm">
            <EmptyState
              title="任务不存在或已下架"
              hint="这个任务可能尚未发布、已被删除或已经下架。"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/taskhall')}
                  className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                >
                  返回任务大厅
                </button>
              }
            />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
        <AppHeader title="任务详情" backTo="/taskhall" />
        <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
          <div className="border border-line bg-white shadow-sm">
            <ErrorState message={error.message || '任务详情加载失败'} onRetry={reload} />
          </div>
        </main>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-canvas text-ink font-sans pb-20">
        <AppHeader title="任务详情" backTo="/taskhall" />
        <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto">
          <div className="border border-line bg-white shadow-sm">
            <EmptyState title="任务不存在或已下架" hint="请返回任务大厅重新选择。" />
          </div>
        </main>
      </div>
    );
  }

  const status = Number(task.completionStatus ?? 0);
  const relation = task.viewerRelation;
  const images = parseImages(task.images).map(resolveMediaUrl).filter(Boolean);

  let actionContent;
  if (status === 5) {
    actionContent = mutedHint('任务已撤销');
  } else if (relation === 'stranger') {
    actionContent = status === 0 ? (
      <button
        type="button"
        onClick={() => setDialog('accept')}
        disabled={pending}
        className={PRIMARY_BUTTON}
      >
        {pending ? '处理中…' : '接单'}
      </button>
    ) : mutedHint('任务已被接单');
  } else if (relation === 'accepter') {
    if (status === 1) {
      actionContent = (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setDialog('complete')}
            disabled={pending}
            className={PRIMARY_BUTTON}
          >
            {pending ? '处理中…' : '标记为已完成'}
          </button>
          <button
            type="button"
            onClick={() => setDialog('withdraw')}
            disabled={pending}
            className={DANGER_BUTTON}
          >
            取消接单
          </button>
        </div>
      );
    } else if (status === 2) {
      actionContent = mutedHint('等待发布人确认完成');
    } else if (status === 3) {
      actionContent = mutedHint('已完成，等待双方评价');
    } else if (status === 4) {
      actionContent = mutedHint('任务已结束');
    } else {
      actionContent = mutedHint('任务已被接单');
    }
  } else if (relation === 'publisher') {
    if (status === 0) {
      actionContent = mutedHint('等待接单');
    } else if (status === 1) {
      actionContent = mutedHint('等待接单方完成');
    } else if (status === 2) {
      actionContent = (
        <button
          type="button"
          onClick={() => setDialog('confirm')}
          disabled={pending}
          className={PRIMARY_BUTTON}
        >
          {pending ? '处理中…' : '确认完成'}
        </button>
      );
    } else if (status === 3) {
      actionContent = mutedHint('已完成，等待双方评价');
    } else if (status === 4) {
      actionContent = mutedHint('任务已结束');
    } else {
      actionContent = mutedHint('任务已撤销');
    }
  } else {
    actionContent = mutedHint('当前身份无法操作该任务');
  }

  const dialogContent = dialog ? DIALOGS[dialog] : null;

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
      <AppHeader title="任务详情" backTo="/taskhall" />

      <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-6xl mx-auto space-y-6">
        {/* 标题与状态 */}
        <div className="border border-line bg-white p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {task.isUrgent ? (
              <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 text-xs font-bold">
                <Flame size={12} /> 加急
              </span>
            ) : null}
            <span className="bg-brand-soft text-brand border border-line px-2.5 py-0.5 text-xs font-bold">
              {task.category}
            </span>
            <StatusPill status={task.completionStatus} />
          </div>
          <h1 className="text-2xl md:text-3xl font-black leading-tight text-ink">{task.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Clock size={14} /> 截止：{formatDateTime(task.endTime)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> 交接地点：{task.location || '未填写'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-12 border border-line bg-white divide-y divide-line lg:divide-y-0 lg:divide-x shadow-sm">
          {/* 左侧：任务内容 */}
          <div className="col-span-12 lg:col-span-8 p-6 md:p-8 space-y-8">
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-brand">
                <FileText size={16} /> 任务描述
              </h2>
              <p className="text-sm leading-relaxed text-ink whitespace-pre-line">
                {task.description}
              </p>
            </section>

            {task.requirementDetail ? (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-brand">
                  <Tag size={16} /> 具体要求
                </h2>
                <p className="text-sm leading-relaxed text-muted pl-4 border-l-2 border-brand whitespace-pre-line">
                  {task.requirementDetail}
                </p>
              </section>
            ) : null}

            {images.length > 0 ? (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-brand">
                  <Images size={16} /> 任务图片
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {images.map((src, index) => (
                    <div key={src + index} className="aspect-square border border-line bg-canvas overflow-hidden">
                      <img
                        src={src}
                        alt={`任务图片 ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          {/* 右侧：关键信息与操作 */}
          <aside className="col-span-12 lg:col-span-4 p-6 md:p-8 bg-canvas flex flex-col gap-6">
            <div className="border-b border-line pb-4">
              <div className="text-xs text-muted tracking-wider">报酬</div>
              <div className="mt-1 text-3xl font-black text-brand">{formatPrice(task.price)}</div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-brand shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-muted">交接地点</div>
                  <div className="text-sm font-bold text-ink">{task.location || '未填写'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-brand shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-muted">时间要求</div>
                  <div className="text-sm text-ink leading-relaxed">
                    开始：{formatDateTime(task.startTime)}
                    <br />
                    截止：{formatDateTime(task.endTime)}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User size={16} className="text-brand shrink-0 mt-0.5" />
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-muted">发布人学号</div>
                  <div className="text-sm text-ink break-all">{task.publisherStuId}</div>
                </div>
              </div>
            </div>

            <div className="border border-line bg-white p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-muted">
                <PhoneCall size={12} /> 联系方式
              </div>
              {task.contactInfo ? (
                <div className="text-sm font-bold text-ink break-all">{task.contactInfo}</div>
              ) : (
                <div className="text-sm text-muted">接单后可以查看联系方式</div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-line mt-auto">
              <div className="text-sm font-bold text-ink">操作</div>
              {actionContent}
            </div>
          </aside>
        </div>
      </main>

      <Dialog
        open={Boolean(dialog)}
        title={dialogContent?.title}
        description={dialogContent?.description}
        tone={dialogContent?.tone}
        confirmText={dialogContent?.confirmText}
        cancelText="再想想"
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
