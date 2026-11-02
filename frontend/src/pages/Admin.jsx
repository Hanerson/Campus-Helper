import { useState } from 'react';
import { CheckCircle2, ClipboardList, Star, Users } from 'lucide-react';
import { adminAPI } from '../services/api';
import useApi from '../hooks/useApi';
import { useToast } from '../components/ui/useToast';
import AppHeader from '../components/AppHeader';
import StatusPill from '../components/ui/StatusPill';
import Dialog from '../components/ui/Dialog';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { STATUS_LABELS, formatDateTime } from '../utils/format';

const PAGE_SIZE = 20;

const STAT_CARDS = [
  { key: 'totalTasks', label: '累计任务', icon: ClipboardList },
  { key: 'completedTasks', label: '已完成', icon: CheckCircle2 },
  { key: 'activeUsers', label: '活跃用户', icon: Users },
  { key: 'averageRating', label: '平均评分', icon: Star }
];

// 状态筛选：全部 + 0-5 六种完成状态
const STATUS_FILTERS = [
  { value: null, label: '全部' },
  ...Object.entries(STATUS_LABELS).map(([code, label]) => ({ value: Number(code), label }))
];

// 已完成、已评价、已撤销的任务不再提供下架
const OFFLINE_ALLOWED = [0, 1, 2];

export default function Admin() {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [target, setTarget] = useState(null);
  const [pending, setPending] = useState(false);

  const statsApi = useApi(() => adminAPI.stats(), []);

  const tasksApi = useApi(() => {
    const params = { pageNum, pageSize: PAGE_SIZE };
    if (statusFilter !== null) params.status = statusFilter;
    return adminAPI.tasks(params);
  }, [statusFilter, pageNum]);

  const stats = statsApi.data?.data ?? {};
  const list = tasksApi.data?.data?.list ?? [];
  // 接口不返回总数，用当前页是否满页判断还有没有下一页
  const hasNext = list.length === PAGE_SIZE;

  // 空状态文案要区分“平台没有任务”和“翻到了空页”，后者还要保留翻页入口
  const emptyTitle = pageNum > 1
    ? '本页没有任务'
    : statusFilter === null ? '暂无任务' : '该状态下没有任务';
  const emptyHint = pageNum > 1
    ? '当前页已经没有任务记录，返回第一页重新查看。'
    : statusFilter === null
      ? '平台还没有任务记录，稍后再来看看。'
      : '当前筛选条件下没有任务，切换其他状态试试。';
  const showPagination = list.length > 0 || pageNum > 1;

  const handleFilterChange = (value) => {
    setStatusFilter(value);
    setPageNum(1);
  };

  const handleOffline = async () => {
    if (!target || pending) return;
    setPending(true);
    try {
      await adminAPI.offline(target.id);
      toast.success('任务已下架');
      setTarget(null);
      tasksApi.reload();
    } catch (err) {
      toast.error(err?.message || '下架失败，请稍后重试');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
      <AppHeader title="管理后台" backTo="/dashboard" />

      <main className="px-6 md:px-16 -mt-6 relative z-10 max-w-7xl mx-auto">
        <div className="space-y-6">
          {/* 平台统计 */}
          {statsApi.error ? (
            <div className="border border-line bg-white shadow-sm">
              <ErrorState
                message={statsApi.error.message || '统计数据加载失败'}
                onRetry={statsApi.reload}
              />
            </div>
          ) : (
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {STAT_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.key} className="border border-line bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-bold text-muted">{card.label}</div>
                      <Icon size={18} className="text-brand shrink-0" />
                    </div>
                    {statsApi.loading ? (
                      <div className="h-8 w-20 bg-line animate-pulse mt-3" />
                    ) : (
                      <div className="text-3xl font-black mt-1 text-ink">
                        {stats[card.key] ?? 0}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* 任务管理 */}
          <section className="border border-line bg-white shadow-sm">
            <div className="px-6 py-5 border-b border-line flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">任务管理</h2>
                <p className="text-sm text-muted mt-1">按完成状态筛选，必要时下架不合规的任务</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((filter) => (
                  <button
                    key={filter.value === null ? 'all' : filter.value}
                    onClick={() => handleFilterChange(filter.value)}
                    className={`px-4 py-2 text-sm font-bold transition border ${
                      statusFilter === filter.value
                        ? 'bg-brand border-brand text-white hover:bg-brand-hover'
                        : 'bg-white border-line text-muted hover:bg-brand-soft'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {tasksApi.loading ? (
              <div className="p-6 space-y-3 animate-pulse">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="h-10 bg-line" />
                ))}
              </div>
            ) : tasksApi.error ? (
              <ErrorState
                message={tasksApi.error.message || '任务列表加载失败'}
                onRetry={tasksApi.reload}
              />
            ) : (
              <>
                {list.length === 0 ? (
                  <EmptyState
                    title={emptyTitle}
                    hint={emptyHint}
                    action={
                      pageNum > 1 ? (
                        <button
                          onClick={() => setPageNum(1)}
                          className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                        >
                          返回第一页
                        </button>
                      ) : null
                    }
                  />
                ) : (
                  <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-sm">
                    <thead>
                      <tr className="bg-canvas text-muted text-xs">
                        <th className="px-5 py-3 text-left font-bold">ID</th>
                        <th className="px-5 py-3 text-left font-bold">标题</th>
                        <th className="px-5 py-3 text-left font-bold">分类</th>
                        <th className="px-5 py-3 text-left font-bold">状态</th>
                        <th className="px-5 py-3 text-left font-bold">发布人</th>
                        <th className="px-5 py-3 text-left font-bold">创建时间</th>
                        <th className="px-5 py-3 text-right font-bold">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {list.map((task) => {
                        const canOffline = OFFLINE_ALLOWED.includes(Number(task.completionStatus));
                        return (
                          <tr key={task.id} className="hover:bg-brand-soft transition">
                            <td className="px-5 py-4 font-mono text-muted">{task.id}</td>
                            <td className="px-5 py-4">
                              <span className="block max-w-xs font-bold text-ink truncate">
                                {task.title || '未命名任务'}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <span className="inline-block px-2 py-0.5 bg-brand-soft text-brand border border-line text-xs font-bold">
                                {task.category || '未分类'}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <StatusPill status={task.completionStatus} />
                            </td>
                            <td className="px-5 py-4 font-mono text-muted">
                              {task.publisherStuId || '—'}
                            </td>
                            <td className="px-5 py-4 text-muted whitespace-nowrap">
                              {formatDateTime(task.createdAt)}
                            </td>
                            <td className="px-5 py-4 text-right">
                              {canOffline ? (
                                <button
                                  onClick={() => setTarget(task)}
                                  className="px-3 py-1.5 border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 transition"
                                >
                                  下架
                                </button>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                )}

                {showPagination && (
                  <div className="flex justify-center items-center gap-4 px-6 py-5 border-t border-line">
                    <button
                      disabled={pageNum === 1}
                      onClick={() => setPageNum((page) => page - 1)}
                      className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft"
                    >
                      上一页
                    </button>
                    <span className="text-sm font-mono text-muted bg-white px-4 py-2 border border-line">
                      第 {pageNum} 页
                    </span>
                    <button
                      disabled={!hasNext}
                      onClick={() => setPageNum((page) => page + 1)}
                      className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft"
                    >
                      下一页
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <Dialog
        open={Boolean(target)}
        title="确认下架该任务？"
        description={
          target
            ? `任务「${target.title || target.id}」下架后将不再出现在任务大厅，且无法恢复。`
            : ''
        }
        tone="danger"
        confirmText={pending ? '处理中…' : '确认下架'}
        cancelText="取消"
        onConfirm={handleOffline}
        onCancel={() => { if (!pending) setTarget(null); }}
      />
    </div>
  );
}
