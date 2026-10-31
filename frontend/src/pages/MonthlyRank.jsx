import { useState } from 'react';
import { Trophy, Star, Target, TrendingUp, Compass, Loader2 } from 'lucide-react';
import { leaderboardAPI } from '../services/api';
import useApi from '../hooks/useApi';
import AppHeader from '../components/AppHeader';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';

const TABS = [
    { key: 'composite', label: '综合排行', icon: Trophy },
    { key: 'score', label: '积分排行', icon: Star },
    { key: 'tasks', label: '接单排行', icon: Target }
];

const getRankCardClass = (rank) => {
    if (rank === 1) return 'bg-brand-soft border-l-4 border-l-brand';
    if (rank === 2) return 'bg-canvas border-l-4 border-l-ink';
    if (rank === 3) return 'bg-canvas border-l-4 border-l-gray-400';
    return 'bg-white border-l-4 border-l-transparent';
};

const getRankBadgeClass = (rank) => {
    if (rank === 1) return 'bg-brand text-white';
    if (rank === 2) return 'bg-ink text-white';
    if (rank === 3) return 'bg-gray-400 text-white';
    return 'bg-canvas text-muted border border-line';
};

export default function MonthlyRank() {
    const [activeTab, setActiveTab] = useState('composite');
    const { data, loading, error, reload } = useApi(
        () => leaderboardAPI.getLeaderboard(activeTab, 50),
        [activeTab]
    );

    const users = data?.data?.users ?? [];
    const activeLabel = TABS.find((tab) => tab.key === activeTab)?.label || '综合排行';

    return (
        <div className="min-h-screen bg-canvas text-ink font-sans pb-20 overflow-x-hidden">
            <AppHeader title="月度排名" backTo="/dashboard" />

            {/* 榜单封面 */}
            <section className="relative h-[30vh] min-h-[260px] overflow-hidden">
                <img
                    src="/images/campus/nju-gulou-campus.jpg"
                    alt="南京大学校园"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-black/20" />

                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand text-white text-[10px] tracking-widest font-bold">
                                <Compass size={12} />
                                校园互助榜单
                            </div>
                            <h1 className="text-white text-3xl md:text-4xl font-black tracking-wide">
                                校园互助 · 贡献月度排行榜
                            </h1>
                            <p className="text-white/70 text-xs max-w-2xl leading-relaxed">
                                诚朴雄伟，励学敦行。榜单根据本月完成的任务与收到的评价计算，记录每一位愿意帮忙的同学。
                            </p>
                        </div>

                        <div className="hidden md:block text-white text-right border-l border-white/20 pl-6">
                            <div className="text-[10px] text-white/50 tracking-wider">当前榜单</div>
                            <div className="text-xl font-black mt-1 text-brand-soft">{activeLabel}</div>
                        </div>
                    </div>
                </div>
            </section>

            <main className="px-6 md:px-16 -mt-6 relative z-30 max-w-7xl mx-auto">
                <div className="space-y-6">
                    {/* 切换栏 */}
                    <div className="border border-line bg-white p-5 shadow-sm flex flex-wrap gap-3 items-center justify-start">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition border ${
                                        activeTab === tab.key
                                            ? 'bg-brand border-brand text-white'
                                            : 'bg-white text-muted border-line hover:bg-brand-soft'
                                    }`}
                                >
                                    <Icon size={16} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* 榜单数据 */}
                    <div className="border border-line bg-white shadow-sm divide-y divide-line">
                        {loading ? (
                            <div className="p-20 text-center">
                                <Loader2 className="animate-spin text-brand mx-auto mb-4" size={30} />
                                <div className="text-sm font-bold text-muted">正在加载排行榜…</div>
                            </div>
                        ) : error ? (
                            <ErrorState
                                message={error.message || '排行榜加载失败'}
                                onRetry={reload}
                            />
                        ) : users.length === 0 ? (
                            <EmptyState
                                title="暂无排行数据"
                                hint="本月还没有已确认完成的任务，完成一次互助后就会出现在这里。"
                            />
                        ) : (
                            users.map((user, index) => {
                                const rank = index + 1;
                                return (
                                    <div
                                        key={user.stuId || rank}
                                        className={`px-6 md:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition ${getRankCardClass(rank)}`}
                                    >
                                        <div className="flex items-center gap-4 flex-1 min-w-0 w-full">
                                            <span className={`inline-flex items-center justify-center w-10 h-10 font-mono font-black text-sm shrink-0 ${getRankBadgeClass(rank)}`}>
                                                {rank}
                                            </span>

                                            <Avatar
                                                stuId={user.stuId || ''}
                                                nickname={user.nickname}
                                                src={user.avatarUrl}
                                                size={44}
                                            />

                                            <div className="min-w-0">
                                                <div className="text-base font-bold truncate">
                                                    {user.nickname || '同学'}
                                                </div>
                                                <div className="text-xs text-muted font-mono">
                                                    学号：{user.stuId || '未填写'}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-x-10 gap-y-2 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-line text-right">
                                            {activeTab === 'score' && (
                                                <div>
                                                    <div className="text-[10px] text-muted">积分</div>
                                                    <div className="text-xl font-black text-brand mt-0.5">{user.score ?? 0}</div>
                                                </div>
                                            )}

                                            {activeTab === 'tasks' && (
                                                <div>
                                                    <div className="text-[10px] text-muted">完成单数</div>
                                                    <div className="text-xl font-black text-brand mt-0.5">{user.tasksCompleted ?? 0}</div>
                                                </div>
                                            )}

                                            {activeTab === 'composite' && (
                                                <>
                                                    <div>
                                                        <div className="text-[10px] text-muted">积分</div>
                                                        <div className="text-sm font-bold mt-0.5">{user.score ?? 0}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-[10px] text-muted">完成单数</div>
                                                        <div className="text-sm font-bold mt-0.5">{user.tasksCompleted ?? 0}</div>
                                                    </div>
                                                    <div className="min-w-[84px]">
                                                        <div className="text-[10px] text-muted">综合得分</div>
                                                        <div className="text-xl font-black text-brand mt-0.5">{user.compositeScore ?? 0}</div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* 规则说明 */}
                    <div className="border border-line bg-white p-6 shadow-sm">
                        <h3 className="font-bold text-sm text-brand mb-3 flex items-center gap-2">
                            <TrendingUp size={16} />
                            排行说明
                        </h3>
                        <p className="text-sm text-ink">综合得分 = 积分 ÷ 10 × 0.3 + 完成单数</p>
                        <p className="text-sm text-muted mt-2 leading-relaxed">
                            积分来自完成任务与收到的评价，完成单数只统计已确认完成的任务。
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
