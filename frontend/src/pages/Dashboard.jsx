import React, { useEffect, useState } from "react";
import {
    Bell,
    MessageCircle,
    Trophy,
    User,
    ClipboardList,
    Megaphone,
    ChevronRight,
    Flame,
    Users,
    Sparkles,
    MapPin,
    Clock,
    Tag
} from "lucide-react";
import {useNavigate} from "react-router-dom";
import { profileAPI, taskAPI, taskCompletionAPI, leaderboardAPI } from "../services/api";
import LoginReminderModal from '../components/LoginReminderModal';
import {campusNewsData} from "../constants/campus_news.js";

export default function Dashboard() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userInfo, setUserInfo] = useState({
        nickname: '',
        avatarUrl: '',
        email: ''
    });
    
    // 登录提醒相关状态
    const [showReminder, setShowReminder] = useState(false);
    const [reminders, setReminders] = useState(null);
    
    // 排行榜数据
    const [top3Users, setTop3Users] = useState([]);

    // 获取用户信息
    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const result = await profileAPI.getProfile();
                if (result.code === 200 && result.data) {
                    setUserInfo({
                        nickname: result.data.nickname || '用户',
                        avatarUrl: result.data.avatarUrl || '',
                        email: localStorage.getItem('current_stuId') + '@nju.edu.cn'
                    });
                }
            } catch (err) {
                console.error('获取用户信息失败', err);
            }
        };

        fetchUserInfo();
    }, []);
    
    // 检查登录提醒
    useEffect(() => {
        const checkLoginReminders = async () => {
            try {
                const result = await taskCompletionAPI.getLoginReminders();
                if (result.code === 200 && result.data) {
                    const { pendingConfirmTasks = [], acceptedTasks = [] } = result.data;
                    
                    // 只有当有待处理任务时才显示弹窗
                    if (pendingConfirmTasks.length > 0 || acceptedTasks.length > 0) {
                        setReminders(result.data);
                        setShowReminder(true);
                    }
                }
            } catch (err) {
                console.error('获取登录提醒失败', err);
            }
        };
        
        checkLoginReminders();
    }, []);
    
    // 获取首页TOP3排行榜
    useEffect(() => {
        const fetchTop3 = async () => {
            try {
                const result = await leaderboardAPI.getTop3();
                if (result.code === 200 && result.data) {
                    setTop3Users(result.data);
                }
            } catch (err) {
                console.error('获取排行榜失败', err);
            }
        };
        
        fetchTop3();
    }, []);

    // 获取任务列表（最多10条）
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const result = await taskAPI.getTaskList({ pageNum: 1, pageSize: 10 });
                if (result.code === 200 && result.data) {
                    setTasks(result.data.list || []);
                }
            } catch (err) {
                console.error('获取任务列表失败', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const banners = [
        "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000",
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000"
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % banners.length);
        }, 5000);

        return () => clearInterval(timer);
    }, []);

    const navigate = useNavigate();

    const quickEntries = [
        {
            title: "任务大厅",
            desc: "查看校园互助与跑腿需求",
            icon: ClipboardList,
            href: "TaskHall"
        },
        {
            title: "社区论坛",
            desc: "与同学即时沟通",
            icon: MessageCircle,
            href: "Formula"
        },
        {
            title: "月度排行",
            desc: "查看本月活跃贡献榜",
            icon: Trophy,
            href: "MonthlyRank"
        },
        {
            title: "个人主页",
            desc: "管理个人资料与任务",
            icon: User,
            href: "profile"
        }
    ];




    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans overflow-x-hidden">

            {/* 顶部导航 */}
            <div className="absolute top-0 left-0 w-full z-50">
                <div className="h-20 px-6 md:px-16 flex items-center justify-between">

                    {/* Logo */}
                    <div className="flex items-center gap-4">
                        {/* 这里替换成你的 favicon.svg，路径 /favicon.svg */}
                        <img
                            src="/favicon.svg"
                            alt="CampusHelper Logo"
                            className="w-11 h-11 object-contain"
                        />

                        <div>
                            <div className="text-white font-bold text-lg">
                                CampusHelper
                            </div>

                            <div className="text-white/70 text-sm">
                                南京大学校园互助平台
                            </div>
                        </div>
                    </div>

                    {/* 个人资料展示 */}
                    <button
                        onClick={() => navigate('/profile')}
                        className="flex items-center gap-3 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-2 hover:bg-white/20 transition cursor-pointer"
                    >
                        {/* 头像 */}
                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/50">
                            <img
                                src={userInfo.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${localStorage.getItem('current_stuId')}`}
                                alt="头像"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* 昵称和邮箱 */}
                        <div className="text-left">
                            <div className="text-white font-semibold text-sm">
                                {userInfo.nickname || '加载中...'}
                            </div>
                            <div className="text-white/60 text-xs">
                                {userInfo.email || ''}
                            </div>
                        </div>
                    </button>
                </div>
            </div>

            {/* HERO */}
            <section className="relative h-[42vh] min-h-[500px] overflow-hidden">

                {/* 轮播图 */}
                {banners.map((img, index) => (
                    <img
                        key={index}
                        src={img}
                        alt="Campus"
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                            currentSlide === index
                                ? "opacity-100"
                                : "opacity-0"
                        }`}
                    />
                ))}

                {/* 渐变遮罩 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/10" />

                {/* 内容 */}
                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-24">

                    <div className="max-w-3xl">

                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl border border-white/20 text-white mb-6">
                            <Sparkles size={16} />
                            南京大学校园互助平台
                        </div>

                        <h1 className="text-white text-5xl md:text-6xl font-bold leading-tight">
                            连接校园中的每一次互助
                        </h1>

                        <p className="mt-6 text-white/80 text-lg leading-relaxed max-w-2xl">
                            为南京大学学生打造的校园互助与交流平台。
                            在这里发布任务、寻找伙伴、参与校园社区，
                            让人与人之间的连接重新回到校园本身。
                        </p>
                    </div>
                </div>
            </section>

            {/* 浮动功能入口 */}
            <section className="relative z-30 px-6 md:px-16">

                <div className="-mt-16 backdrop-blur-2xl bg-white/75 border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.08)] overflow-hidden">

                    <div className="grid grid-cols-2 md:grid-cols-4">

                        {quickEntries.map((item, index) => {
                            const Icon = item.icon;
                            const href = item.href;

                            return (
                                <button
                                    key={item.title}
                                    className={`
                                        group
                                        p-8
                                        text-left
                                        bg-white/40
                                        hover:bg-white/80
                                        transition-all
                                        border-[#E8E5EC]
                                        ${
                                        index !== 3
                                            ? "md:border-r"
                                            : ""
                                    }
                                        ${
                                        index < 2
                                            ? "border-b md:border-b-0"
                                            : ""
                                    }
                                    `}

                                    onClick={() => navigate('/' + href)}
                                >
                                    <div className="flex items-center justify-between mb-8">

                                        <div className="w-12 h-12 bg-[#F3EDF8] text-[#5A2A83] flex items-center justify-center">
                                            <Icon size={22} />
                                        </div>

                                        <ChevronRight
                                            size={18}
                                            className="
                                                text-[#999]
                                                group-hover:translate-x-1
                                                transition
                                            "
                                        />
                                    </div>

                                    <div className="text-xl font-semibold mb-3">
                                        {item.title}
                                    </div>

                                    <div className="text-[#666] leading-relaxed">
                                        {item.desc}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 主内容 */}
            <main className="px-6 md:px-16 pt-20 pb-16">

                {/* 平台状态 */}
                <section className="grid grid-cols-2 md:grid-cols-4 border border-[#E8E5EC] bg-white">

                    {[
                        {
                            label: "在线用户",
                            value: "214"
                        },
                        {
                            label: "今日任务",
                            value: "68"
                        },
                        {
                            label: "消息总数",
                            value: "3,421"
                        },
                        {
                            label: "本月活跃度",
                            value: "98%"
                        }
                    ].map((item, index) => (
                        <div
                            key={item.label}
                            className={`
                                p-8
                                border-[#E8E5EC]
                                ${
                                index !== 3
                                    ? "border-r"
                                    : ""
                            }
                            `}
                        >
                            <div className="text-3xl font-bold text-[#5A2A83]">
                                {item.value}
                            </div>

                            <div className="mt-2 text-[#666]">
                                {item.label}
                            </div>
                        </div>
                    ))}
                </section>

                {/* 主体区域 */}
                <section className="grid grid-cols-12 border border-t-0 border-[#E8E5EC] bg-white">

                    {/* 左侧任务流 */}
                    <div className="col-span-12 lg:col-span-8 border-r border-[#E8E5EC]">

                        <div className="px-8 py-7 border-b border-[#E8E5EC] flex items-center justify-between">

                            <div>
                                <h2 className="text-3xl font-bold">
                                    最新任务
                                </h2>

                                <p className="text-[#666] mt-3">
                                    当前校园中的实时互助需求
                                </p>
                            </div>

                            <button 
                                onClick={() => navigate('/TaskHall')}
                                className="text-[#5A2A83] font-semibold hover:opacity-50 transition flex items-center gap-1"
                            >
                                查看全部
                                <ChevronRight size={16} />
                            </button>
                            <button
                                onClick={() => navigate('/taskpublisher')}
                                className="text-[#5A2A83] font-semibold hover:opacity-50 transition flex items-center gap-1"
                            >
                                发布新需求
                                <ChevronRight size={16} />
                            </button>
                        </div>

                        <div>
                            {loading ? (
                                <div className="px-8 py-12 text-center text-gray-500">
                                    加载中...
                                </div>
                            ) : tasks.length === 0 ? (
                                <div className="px-8 py-12 text-center">
                                    <div className="text-gray-400 mb-2">暂无任务</div>
                                    <div className="text-sm text-gray-500">快去任务大厅看看吧</div>
                                </div>
                            ) : (
                                tasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="
                                            px-8
                                            py-6
                                            border-b
                                            border-[#E8E5EC]
                                            hover:bg-[#FAF8FC]
                                            transition
                                            cursor-pointer
                                        "
                                        onClick={() => navigate(`/TaskHall/${task.id}`)}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            {/* 左侧信息 */}
                                            <div className="flex-1">
                                                {/* 标题和加急标签 */}
                                                <div className="flex items-center gap-3 mb-3">
                                                    {task.isUrgent === 1 && (
                                                        <span className="px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded flex items-center gap-1">
                                                            <Flame size={12} />
                                                            加急
                                                        </span>
                                                    )}
                                                    <h3 className="text-lg font-semibold text-[#1F1F1F] line-clamp-1">
                                                        {task.title}
                                                    </h3>
                                                </div>

                                                {/* 描述 */}
                                                {task.description && (
                                                    <p className="text-sm text-[#666] mb-4 line-clamp-2">
                                                        {task.description}
                                                    </p>
                                                )}

                                                {/* 底部信息栏 */}
                                                <div className="flex items-center gap-6 text-sm text-[#888]">
                                                    {/* 地点 */}
                                                    <div className="flex items-center gap-1">
                                                        <MapPin size={14} />
                                                        <span>{task.location}</span>
                                                    </div>

                                                    {/* 分类 */}
                                                    {task.category && (
                                                        <div className="flex items-center gap-1">
                                                            <Tag size={14} />
                                                            <span>{task.category}</span>
                                                        </div>
                                                    )}

                                                    {/* 截止时间 */}
                                                    {task.endTime && (
                                                        <div className="flex items-center gap-1">
                                                            <Clock size={14} />
                                                            <span>截止: {new Date(task.endTime).toLocaleDateString('zh-CN')}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* 右侧价格 */}
                                            <div className="text-right shrink-0">
                                                <div className="text-2xl font-bold text-[#5A2A83]">
                                                    {task.price === '0' || task.price === '免费' ? '免费' : `${task.price}`}
                                                </div>
                                                <div className="text-xs text-[#888] mt-1">
                                                    点击查看详情
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* 右侧 */}
                    <div className="col-span-12 lg:col-span-4 bg-[#FBFAFC]">

                        {/* 榜单 */}
                        <section className="border-b border-[#E8E5EC]">

                            <div className="px-8 py-7">

                                <h3 className="text-3xl font-bold mb-3">
                                    月度排行
                                </h3>

                                <p className="text-[#666]">
                                    本月校园互助活跃用户
                                </p>
                            </div>

                            <div>

                                {top3Users.length === 0 ? (
                                    <div className="px-8 py-12 text-center text-gray-500">
                                        <Trophy size={48} className="mx-auto mb-4 text-gray-300" />
                                        <p>暂无排行榜数据</p>
                                    </div>
                                ) : (
                                    top3Users.map((user, index) => (
                                        <div
                                            key={user.stuId || index}
                                            className="
                                                px-8
                                                py-6
                                                border-t
                                                border-[#E8E5EC]
                                                flex
                                                items-center
                                                justify-between
                                            "
                                        >
                                            <div className="flex items-center gap-5">

                                                <div className={`text-4xl font-bold w-10 ${
                                                    index === 0 ? 'text-yellow-500' :
                                                    index === 1 ? 'text-gray-400' :
                                                    'text-orange-500'
                                                }`}>
                                                    {index + 1}
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    {/* 头像 */}
                                                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#E8E5EC] bg-white">
                                                        <img
                                                            src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${index}`}
                                                            alt={user.nickname}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    
                                                    <div>
                                                        <div className="font-semibold text-lg">
                                                            {user.nickname}
                                                        </div>

                                                        <div className="text-[#666] mt-1">
                                                            完成 {user.tasksCompleted} 次互助
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-[#5A2A83] font-bold text-lg">
                                                    {user.score}
                                                </div>
                                                <div className="text-xs text-[#888] mt-1">
                                                    综合得分: {user.compositeScore}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        <section className="p-8">

                            <div className="flex items-center gap-3 mb-8">
                                <Megaphone className="text-[#5A2A83]" />

                                <h3 className="text-3xl font-bold">
                                    平台动态
                                </h3>
                            </div>

                            <div className="space-y-4">

                                {campusNewsData.slice().reverse().map((news) => (
                                    <div
                                        key={news.id}
                                        className="p-5 bg-white border border-[#E8E5EC] hover:border-[#CDB8E0] transition"
                                    >
                                        {/* 新闻标题 */}
                                        <div className="leading-relaxed text-[#333] font-medium">
                                            {news.message}
                                        </div>
                                        {/* 发布时间 */}
                                        <div className="mt-2 text-xs text-[#999]">
                                            发布于：{news.date}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </section>

                {/* 宣传流 */}
                <section className="mt-12 bg-[#F3EDF8] border border-[#E8E5EC] overflow-hidden">

                    <div className="px-8 py-7 border-b border-[#E8E5EC] flex items-center justify-between">

                        <div>

                            <h2 className="text-3xl font-bold">
                                校园活动与宣传
                            </h2>

                            <p className="text-[#666] mt-3">
                                平台活动、开发招募与校园资讯
                            </p>
                        </div>

                        <Bell className="text-[#5A2A83]" />
                    </div>

                    <div className="overflow-x-auto">

                        <div className="flex min-w-max">

                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="
                                        w-[340px]
                                        bg-white
                                        border-r
                                        border-[#E8E5EC]
                                    "
                                >
                                    <img
                                        src={`https://picsum.photos/700/500?random=${item}`}
                                        alt=""
                                        className="w-full h-[220px] object-cover"
                                    />

                                    <div className="p-6">

                                        <div className="text-2xl font-semibold leading-relaxed">
                                            CampusHelper 开发组招募进行中
                                        </div>

                                        <div className="mt-4 text-[#666] leading-relaxed">
                                            欢迎前端、后端以及设计方向同学加入，
                                            一起构建真正服务校园的平台。
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-20 bg-[#4A256D] text-white px-8 py-12">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">

                        <div>

                            <div className="text-2xl font-bold">
                                CampusHelper
                            </div>

                            <div className="mt-3 text-white/70 leading-relaxed">
                                南京大学校园互助平台概念设计
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-8 text-white/80">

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
            
            {/* 登录提醒弹窗 */}
            <LoginReminderModal
                visible={showReminder}
                reminders={reminders}
                onClose={() => setShowReminder(false)}
                onConfirm={(taskId) => {
                    // 从列表中移除已确认的任务
                    if (reminders && reminders.pendingConfirmTasks) {
                        const updatedReminders = {
                            ...reminders,
                            pendingConfirmTasks: reminders.pendingConfirmTasks.filter(t => t.id !== taskId)
                        };
                        setReminders(updatedReminders);
                        
                        // 如果没有待确认任务了，关闭弹窗
                        if (updatedReminders.pendingConfirmTasks.length === 0 && 
                            (!updatedReminders.acceptedTasks || updatedReminders.acceptedTasks.length === 0)) {
                            setShowReminder(false);
                        }
                    }
                }}
            />
        </div>
    );
}