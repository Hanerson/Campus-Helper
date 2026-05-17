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
    Sparkles
} from "lucide-react";

export default function Dashboard() {
    const [currentSlide, setCurrentSlide] = useState(0);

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

    const quickEntries = [
        {
            title: "任务大厅",
            desc: "查看校园互助与跑腿需求",
            icon: ClipboardList
        },
        {
            title: "在线私聊",
            desc: "与同学即时沟通",
            icon: MessageCircle
        },
        {
            title: "月度排行",
            desc: "查看本月活跃贡献榜",
            icon: Trophy
        },
        {
            title: "个人主页",
            desc: "管理个人资料与任务",
            icon: User
        }
    ];

    const urgentTasks = [
        {
            title: "仙林校区代取实验模型零件",
            location: "计算机系馆",
            price: "￥30",
            urgent: true
        },
        {
            title: "鼓楼校区帮忙打印课程论文",
            location: "教学楼 A 区",
            price: "￥18",
            urgent: true
        },
        {
            title: "寻找羽毛球双打队友",
            location: "体育馆",
            price: "长期",
            urgent: false
        },
        {
            title: "帮忙代拿快递",
            location: "南苑宿舍",
            price: "￥12",
            urgent: false
        }
    ];

    const leaderboard = [
        {
            name: "Student_Hao",
            score: "1320",
            completed: 32
        },
        {
            name: "Lin_Aurora",
            score: "1198",
            completed: 29
        },
        {
            name: "KiteRiver",
            score: "1044",
            completed: 24
        }
    ];

    const campusNews = [
        "校园开发者团队长期招募 React / Spring Boot 开发者",
        "校园互助功能正式上线，支持实时消息提醒",
        "五月校园活跃榜单已更新",
        "失物招领专区即将开放"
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

                    {/* 导航 */}
                    <div className="hidden md:flex items-center gap-10 text-white/85 text-sm">

                        <button className="hover:text-white transition">
                            首页
                        </button>

                        <button className="hover:text-white transition">
                            任务大厅
                        </button>

                        <button className="hover:text-white transition">
                            排行榜
                        </button>

                        <button className="hover:text-white transition">
                            社区交流
                        </button>
                    </div>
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
                                    加急任务
                                </h2>

                                <p className="text-[#666] mt-3">
                                    当前校园中的实时互助需求
                                </p>
                            </div>

                            <button className="text-[#5A2A83] font-semibold hover:opacity-70 transition">
                                查看全部
                            </button>
                        </div>

                        <div>

                            {urgentTasks.map((task, index) => (
                                <div
                                    key={index}
                                    className="
                                        px-8
                                        py-7
                                        border-b
                                        border-[#E8E5EC]
                                        hover:bg-[#FAF8FC]
                                        transition
                                        cursor-pointer
                                        flex
                                        items-center
                                        justify-between
                                    "
                                >
                                    <div className="flex items-start gap-5">

                                        <div className="mt-1">

                                            {task.urgent ? (
                                                <div className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                                    <Flame size={18} />
                                                </div>
                                            ) : (
                                                <div className="w-11 h-11 rounded-full bg-[#F3EDF8] text-[#5A2A83] flex items-center justify-center">
                                                    <ClipboardList size={18} />
                                                </div>
                                            )}
                                        </div>

                                        <div>

                                            <div className="text-xl font-semibold">
                                                {task.title}
                                            </div>

                                            <div className="mt-3 text-[#666]">
                                                {task.location}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">

                                        <div className="text-2xl font-bold text-[#5A2A83]">
                                            {task.price}
                                        </div>

                                        <div className="text-sm text-[#888] mt-2">
                                            点击查看详情
                                        </div>
                                    </div>
                                </div>
                            ))}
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

                                {leaderboard.map((user, index) => (
                                    <div
                                        key={user.name}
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

                                            <div className="text-4xl font-bold text-[#D8CCE5] w-10">
                                                {index + 1}
                                            </div>

                                            <div>

                                                <div className="font-semibold text-lg">
                                                    {user.name}
                                                </div>

                                                <div className="text-[#666] mt-1">
                                                    完成 {user.completed} 次互助
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-[#5A2A83] font-bold text-lg">
                                            {user.score}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 平台动态 */}
                        <section className="p-8">

                            <div className="flex items-center gap-3 mb-8">
                                <Megaphone className="text-[#5A2A83]" />

                                <h3 className="text-3xl font-bold">
                                    平台动态
                                </h3>
                            </div>

                            <div className="space-y-4">

                                {campusNews.map((news) => (
                                    <div
                                        key={news}
                                        className="
                                            p-5
                                            bg-white
                                            border
                                            border-[#E8E5EC]
                                            hover:border-[#CDB8E0]
                                            transition
                                        "
                                    >
                                        <div className="leading-relaxed text-[#333]">
                                            {news}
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
        </div>
    );
}