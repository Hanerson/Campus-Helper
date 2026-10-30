import {
    Bell,
    ChevronRight,
    ClipboardList,
    Clock,
    Flame,
    MapPin,
    Megaphone,
    MessageCircle,
    Sparkles,
    Tag,
    Trophy,
    User,
    Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { leaderboardAPI, statsAPI, taskAPI } from "../services/api";
import useApi from "../hooks/useApi";
import AppHeader from "../components/AppHeader";
import Avatar from "../components/ui/Avatar";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import { campusNewsData } from "../constants/campus_news.js";
import { formatDate, formatPrice } from "../utils/format";

const quickEntries = [
    {
        title: "任务大厅",
        desc: "查看校园互助与跑腿需求",
        icon: ClipboardList,
        href: "/taskhall"
    },
    {
        title: "月度排行",
        desc: "查看本月活跃贡献榜",
        icon: Trophy,
        href: "/monthly-rank"
    },
    {
        title: "个人主页",
        desc: "管理个人资料与发布的任务",
        icon: User,
        href: "/profile"
    }
];

// 校园剪影：使用本地校园图片，配文与图片内容保持一致。
const campusCards = [
    {
        id: 1,
        image: "/images/campus/nju-gulou-campus.jpg",
        title: "鼓楼校区大礼堂",
        desc: "老校区的红墙与礼堂，是许多同学拍照和集合的地方。"
    },
    {
        id: 2,
        image: "/images/campus/nju-xianlin-building.jpg",
        title: "仙林校区教学楼",
        desc: "日常上课与自习的主楼群，课间总是人来人往。"
    },
    {
        id: 3,
        image: "/images/campus/nju-campus-courtyard.jpg",
        title: "校园庭院",
        desc: "安静的庭院角落，适合小坐、读书，也适合发呆。"
    },
    {
        id: 4,
        image: "/images/campus/nju-rock-garden.jpg",
        title: "赏石园",
        desc: "校园里的赏石园，饭后散步的好去处。"
    }
];

export default function Dashboard() {
    const navigate = useNavigate();

    const tasksApi = useApi(() => taskAPI.getTaskList({ pageNum: 1, pageSize: 10 }), []);
    const top3Api = useApi(() => leaderboardAPI.getTop3(), []);
    const statsApi = useApi(() => statsAPI.getStatsSummary(), []);

    const tasks = tasksApi.data?.data?.list ?? [];
    const top3 = top3Api.data?.data ?? [];
    const stats = statsApi.data?.data ?? {};

    return (
        <div className="min-h-screen bg-canvas text-ink font-sans overflow-x-hidden">
            <AppHeader showBack={false} title="校园互助" />

            {/* HERO */}
            <section className="relative h-[38vh] min-h-[380px] overflow-hidden">
                <img
                    src="/images/campus/nju-eaves-autumn.png"
                    alt="南京大学校园秋色"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />

                <div className="relative z-10 h-full flex flex-col justify-end px-6 md:px-16 pb-10 gap-6">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 text-white text-xs font-bold mb-4">
                            <Sparkles size={14} />
                            南京大学校园互助平台
                        </div>
                        <h1 className="text-white text-4xl md:text-5xl font-black leading-tight">
                            连接校园中的每一次互助
                        </h1>
                        <p className="mt-4 text-white/80 leading-relaxed max-w-2xl">
                            发布任务、接单帮忙，让同学之间的互助更简单。
                        </p>
                    </div>

                    {/* 平台数据 */}
                    <div className="grid grid-cols-2 gap-3 max-w-sm">
                        <div className="border border-white/20 bg-white/10 px-4 py-3 text-white">
                            <div className="text-[11px] text-white/70">累计任务</div>
                            {statsApi.loading ? (
                                <div className="text-2xl font-black mt-1">…</div>
                            ) : statsApi.error ? (
                                <button
                                    onClick={statsApi.reload}
                                    className="text-sm font-bold mt-1 underline hover:text-white/80"
                                >
                                    加载失败，重试
                                </button>
                            ) : (
                                <div className="text-2xl font-black mt-1">{stats.totalTasks ?? 0}</div>
                            )}
                        </div>
                        <div className="border border-white/20 bg-white/10 px-4 py-3 text-white">
                            <div className="text-[11px] text-white/70">已完成</div>
                            {statsApi.loading ? (
                                <div className="text-2xl font-black mt-1">…</div>
                            ) : statsApi.error ? (
                                <button
                                    onClick={statsApi.reload}
                                    className="text-sm font-bold mt-1 underline hover:text-white/80"
                                >
                                    加载失败，重试
                                </button>
                            ) : (
                                <div className="text-2xl font-black mt-1">{stats.completedTasks ?? 0}</div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* 快捷入口 */}
            <section className="relative z-30 px-6 md:px-16">
                <div className="-mt-8 bg-white border border-line shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-3">
                        {quickEntries.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.title}
                                    onClick={() => navigate(item.href)}
                                    className={`group p-6 md:p-8 text-left bg-white hover:bg-brand-soft transition border-line ${
                                        index < quickEntries.length - 1 ? "border-b md:border-b-0 md:border-r" : ""
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="w-12 h-12 bg-brand-soft text-brand flex items-center justify-center">
                                            <Icon size={22} />
                                        </div>
                                        <ChevronRight
                                            size={18}
                                            className="text-muted group-hover:translate-x-1 transition"
                                        />
                                    </div>
                                    <div className="text-xl font-bold mb-2">{item.title}</div>
                                    <div className="text-muted leading-relaxed text-sm">{item.desc}</div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 主内容 */}
            <main className="px-6 md:px-16 pt-10 pb-16 max-w-7xl mx-auto">
                <section className="grid grid-cols-12 border border-line bg-white">
                    {/* 左侧任务流 */}
                    <div className="col-span-12 lg:col-span-8 lg:border-r border-line">
                        <div className="px-6 md:px-8 py-6 border-b border-line flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-bold">最新任务</h2>
                                <p className="text-muted text-sm mt-1">当前校园中的实时互助需求</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => navigate("/taskhall")}
                                    className="text-brand text-sm font-bold hover:underline"
                                >
                                    查看全部
                                </button>
                                <button
                                    onClick={() => navigate("/taskpublisher")}
                                    className="px-5 py-2.5 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                                >
                                    发布任务
                                </button>
                            </div>
                        </div>

                        {tasksApi.loading ? (
                            <div className="p-6 md:p-8 space-y-4">
                                {Array.from({ length: 4 }, (_, index) => (
                                    <div key={index} className="animate-pulse space-y-3 border-b border-line pb-4 last:border-b-0">
                                        <div className="h-5 w-2/3 bg-line" />
                                        <div className="h-4 w-full bg-line" />
                                        <div className="h-4 w-1/2 bg-line" />
                                    </div>
                                ))}
                            </div>
                        ) : tasksApi.error ? (
                            <ErrorState
                                message={tasksApi.error.message || "任务列表加载失败"}
                                onRetry={tasksApi.reload}
                            />
                        ) : tasks.length === 0 ? (
                            <EmptyState
                                title="暂无任务"
                                hint="任务大厅暂时没有待接的任务，先去发布一个吧。"
                                action={
                                    <button
                                        onClick={() => navigate("/taskpublisher")}
                                        className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
                                    >
                                        发布任务
                                    </button>
                                }
                            />
                        ) : (
                            tasks.map((task) => (
                                <div
                                    key={task.id}
                                    onClick={() => navigate(`/taskhall/${task.id}`)}
                                    className="px-6 md:px-8 py-5 border-b border-line last:border-b-0 hover:bg-brand-soft transition cursor-pointer flex items-start justify-between gap-6"
                                >
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {Number(task.isUrgent) === 1 && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 text-xs font-bold">
                                                    <Flame size={12} />
                                                    加急
                                                </span>
                                            )}
                                            {task.category && (
                                                <span className="px-2 py-0.5 bg-brand-soft text-brand border border-line text-xs font-bold">
                                                    {task.category}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-bold text-ink line-clamp-1">{task.title}</h3>
                                        {task.description && (
                                            <p className="text-sm text-muted leading-relaxed line-clamp-2">
                                                {task.description}
                                            </p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
                                            <span className="flex items-center gap-1.5">
                                                <MapPin size={14} />
                                                {task.location || "地点未填写"}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Tag size={14} />
                                                {task.category || "未分类"}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock size={14} />
                                                截止：{formatDate(task.endTime)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="text-right shrink-0">
                                        <div className="text-xl font-black text-brand tracking-tight">
                                            {formatPrice(task.price)}
                                        </div>
                                        <div className="text-xs text-muted mt-1">查看详情 &rarr;</div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* 右侧榜单与公告 */}
                    <aside className="col-span-12 lg:col-span-4 bg-canvas">
                        <section className="border-b border-line">
                            <div className="px-6 py-6">
                                <h3 className="text-xl font-bold">月度排行</h3>
                                <p className="text-muted text-sm mt-1">本月校园互助活跃用户</p>
                            </div>

                            {top3Api.loading ? (
                                <div className="px-6 pb-6 space-y-3">
                                    {Array.from({ length: 3 }, (_, index) => (
                                        <div key={index} className="h-12 bg-line animate-pulse" />
                                    ))}
                                </div>
                            ) : top3Api.error ? (
                                <div className="px-6 pb-6">
                                    <ErrorState
                                        message={top3Api.error.message || "排行榜加载失败"}
                                        onRetry={top3Api.reload}
                                    />
                                </div>
                            ) : top3.length === 0 ? (
                                <div className="px-6 pb-8 text-center text-sm text-muted">
                                    <Trophy size={32} className="mx-auto mb-2 text-gray-300" />
                                    暂无排行榜数据
                                </div>
                            ) : (
                                top3.map((user, index) => (
                                    <div
                                        key={user.stuId || index}
                                        className="px-6 py-4 border-t border-line flex items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className={`w-6 text-center text-lg font-black ${
                                                index === 0 ? "text-amber-500" :
                                                index === 1 ? "text-gray-400" :
                                                "text-orange-500"
                                            }`}>
                                                {index + 1}
                                            </span>
                                            <Avatar
                                                stuId={user.stuId || ""}
                                                nickname={user.nickname}
                                                src={user.avatarUrl}
                                                size={40}
                                            />
                                            <div className="min-w-0">
                                                <div className="font-bold truncate">{user.nickname || "同学"}</div>
                                                <div className="text-xs text-muted">完成 {user.tasksCompleted ?? 0} 单</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-4 text-right shrink-0">
                                            <div>
                                                <div className="text-[10px] text-muted">积分</div>
                                                <div className="text-sm font-black text-brand">{user.score ?? 0}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-muted">完成单数</div>
                                                <div className="text-sm font-black">{user.tasksCompleted ?? 0}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-muted">综合得分</div>
                                                <div className="text-sm font-black text-brand">{user.compositeScore ?? 0}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </section>

                        <section className="p-6">
                            <div className="flex items-center gap-2 mb-5">
                                <Megaphone size={18} className="text-brand" />
                                <h3 className="text-xl font-bold">平台动态</h3>
                            </div>
                            <div className="space-y-3">
                                {campusNewsData.slice().reverse().map((news) => (
                                    <div
                                        key={news.id}
                                        className="p-4 bg-white border border-line hover:border-brand transition"
                                    >
                                        <div className="leading-relaxed text-sm font-medium text-ink">
                                            {news.message}
                                        </div>
                                        <div className="mt-2 text-xs text-muted">发布于：{news.date}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </aside>
                </section>

                {/* 校园剪影 */}
                <section className="mt-10 border border-line bg-brand-soft overflow-hidden">
                    <div className="px-6 md:px-8 py-6 border-b border-line flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">校园剪影</h2>
                            <p className="text-muted text-sm mt-1">来自南京大学校园的日常角落</p>
                        </div>
                        <Bell className="text-brand" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white divide-y sm:divide-y-0 sm:divide-x divide-line">
                        {campusCards.map((card) => (
                            <div key={card.id} className="bg-white">
                                <img
                                    src={card.image}
                                    alt={card.title}
                                    className="w-full h-44 object-cover"
                                />
                                <div className="p-5">
                                    <div className="text-lg font-bold">{card.title}</div>
                                    <div className="mt-2 text-sm text-muted leading-relaxed">{card.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-16 bg-ink text-white px-8 py-10">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <div className="text-2xl font-bold">CampusHelper</div>
                            <div className="mt-2 text-white/60 text-sm">南京大学校园互助平台</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-white/80 text-sm">
                            <div className="flex items-center gap-2">
                                <Users size={18} />
                                社区交流
                            </div>
                            <div className="flex items-center gap-2">
                                <MessageCircle size={18} />
                                在线消息
                            </div>
                            <div className="flex items-center gap-2">
                                <Trophy size={18} />
                                校园榜单
                            </div>
                        </div>
                    </div>
                </footer>
            </main>
        </div>
    );
}
