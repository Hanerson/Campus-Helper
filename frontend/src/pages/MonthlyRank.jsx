import React, { useEffect, useState } from "react";
import { Trophy, Medal, Award, ArrowLeft, TrendingUp, Star, Target, Compass, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { leaderboardAPI } from "../services/api";

export default function MonthlyRank() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('composite');
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rankingType, setRankingType] = useState('综合排行');

    const tabs = [
        { key: 'composite', label: '综合排行', icon: Trophy },
        { key: 'score', label: '积分排行', icon: Star },
        { key: 'tasks', label: '接单排行', icon: Target }
    ];

    // 静态南京大学校园大背景图
    const njuStaticBanner = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000";

    // 获取排行榜数据
    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const result = await leaderboardAPI.getLeaderboard(activeTab, 50);
                if (result.code === 200 && result.data) {
                    setLeaderboardData(result.data.users || []);
                    setRankingType(result.data.typeName || '综合排行');
                }
            } catch (err) {
                console.error('获取排行榜失败', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [activeTab]);

    // --- 核心修复点 1：重新设计排名标签逻辑 ---
    // 剔除繁琐汉字，改用纯文字，并使用 span + flex 实现横向一行排列
    const getRankIcon = (rank) => {
        // 前三名使用有背景色的硬朗直角标签，横向一行平铺
        const commonClasses = "inline-flex items-center justify-center font-mono font-black text-sm w-12 h-12";
        if (rank === 1) return <span className={`${commonClasses} bg-[#5A2A83] text-white`}>1</span>;
        if (rank === 2) return <span className={`${commonClasses} bg-[#1F1F1F] text-white`}>2</span>;
        if (rank === 3) return <span className={`${commonClasses} bg-gray-400 text-white`}>3</span>;
        // 普通排位保持低调纯数字，补零对齐
        return <span className="text-sm font-mono font-bold text-gray-400 w-12 text-center">{rank.toString().padStart(2, '0')}</span>;
    };

    // --- 核心修复点 2：重新设计背景和硬边缘线逻辑 ---
    const getRankBgColor = (rank) => {
        if (rank === 1) return 'bg-[#FAF8FC] border-l-4 border-l-[#5A2A83]';
        if (rank === 2) return 'bg-[#FBFAFC] border-l-4 border-l-[#1F1F1F]';
        if (rank === 3) return 'bg-gray-50 border-l-4 border-l-gray-400';
        return 'bg-white border-l-4 border-l-transparent'; // 普通排位加透明边距保持对齐
    };

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-20 overflow-x-hidden">

            {/* --- SECTION 1: 沉浸式荣誉看板海报流 --- */}
            <section className="relative h-[32vh] min-h-[280px] bg-gray-900 overflow-hidden">
                <img
                    src={njuStaticBanner}
                    alt="南京大学荣誉大厅背景"
                    className="absolute inset-0 w-full h-full object-cover scale-105 filter saturate-[0.85] contrast-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-[#3A145E]/50 to-black/30" />
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white border border-white/10 font-bold text-xs tracking-wider transition"
                    >
                        <ArrowLeft size={14} />
                        返回主页看板
                    </button>
                </div>

                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#5A2A83] text-white text-[10px] tracking-widest uppercase font-bold">
                                <Compass size={12} />
                                校内互助数据中心
                            </div>
                            <h1 className="text-white text-3xl md:text-4xl font-black tracking-wide">
                                校园互助 · 贡献月度排行榜
                            </h1>
                            <p className="text-white/70 text-xs max-w-2xl leading-relaxed font-sans">
                                诚朴雄伟 · 励学敦行。本榜单基于实名账户的真实履约积分与互助频次，经统一身份认证节点加权演算生成。见证每一次温暖的同行。
                            </p>
                        </div>

                        <div className="hidden md:block text-white text-right font-mono border-l border-white/20 pl-6">
                            <div className="text-[10px] text-white/40 tracking-wider">当前透视维度</div>
                            <div className="text-xl font-black mt-1 text-[#F3EDF8]">{rankingType}</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: 控制台与数据平铺流 --- */}
            <main className="px-6 md:px-16 -mt-6 relative z-30 max-w-7xl mx-auto">
                <div className="space-y-6">

                    {/* 控制台横向大平铺：Tab 切换栏 */}
                    <div className="border border-[#E8E5EC] bg-white p-6 shadow-sm flex flex-wrap gap-3 items-center justify-start">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`
                                        flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border
                                        ${activeTab === tab.key
                                        ? 'bg-[#5A2A83] border-[#5A2A83] text-white'
                                        : 'bg-white text-[#666] hover:bg-[#FBFAFC] border-[#E8E5EC]'
                                    }
                                    `}
                                >
                                    <Icon size={16} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* 排行榜核心数据流：破框平铺，直角分割 */}
                    <div className="border border-[#E8E5EC] bg-white shadow-sm divide-y divide-[#E8E5EC]">
                        {loading ? (
                            <div className="p-24 text-center">
                                <Loader2 className="animate-spin text-[#5A2A83] mx-auto mb-4" size={32} />
                                <div className="text-sm font-bold text-gray-400">正在调取公共荣誉数据库快照...</div>
                            </div>
                        ) : leaderboardData.length === 0 ? (
                            <div className="p-24 text-center text-gray-400 text-sm flex flex-col items-center justify-center gap-2">
                                <Trophy size={32} className="text-gray-300" />
                                <div>当前阶段尚无可用结算数据。</div>
                            </div>
                        ) : (
                            leaderboardData.map((user) => (
                                <div
                                    key={user.stuId}
                                    className={`
                                        px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 transition-all
                                        ${getRankBgColor(user.rank)}
                                    `}
                                >
                                    {/* 左侧：排名序号、头像、实名主体信息 */}
                                    <div className="flex items-center gap-6 flex-1 w-full">
                                        <div className="shrink-0 flex items-center justify-start">
                                            {getRankIcon(user.rank)}
                                        </div>

                                        <div className="flex items-center gap-4 flex-1">
                                            {/* 硬核直角头像框 */}
                                            <div className="w-12 h-12 border border-[#E8E5EC] bg-gray-50 shrink-0">
                                                <img
                                                    src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.stuId}`}
                                                    alt={user.nickname}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>

                                            <div className="space-y-0.5">
                                                <div className="text-base font-bold text-[#1F1F1F]">
                                                    {user.nickname}
                                                </div>
                                                <div className="text-xs text-gray-400 font-mono">
                                                    学号: {user.stuId}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 右侧：贡献数据大平铺展示区 */}
                                    <div className="flex items-center justify-end gap-x-12 gap-y-2 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 font-mono">
                                        {activeTab === 'score' && (
                                            <div className="text-right">
                                                <div className="text-xl font-black text-[#5A2A83]">{user.score}</div>
                                                <div className="text-[10px] font-sans text-gray-400 mt-0.5">用户积分账户</div>
                                            </div>
                                        )}

                                        {activeTab === 'tasks' && (
                                            <div className="text-right">
                                                <div className="text-xl font-black text-[#5A2A83]">{user.tasksCompleted} 次</div>
                                                <div className="text-[10px] font-sans text-gray-400 mt-0.5">成功履约单数</div>
                                            </div>
                                        )}

                                        {activeTab === 'composite' && (
                                            <>
                                                <div className="text-right hidden md:block">
                                                    <div className="text-sm font-bold text-[#1F1F1F]">{user.score}</div>
                                                    <div className="text-[10px] font-sans text-gray-400 mt-0.5">当前积分</div>
                                                </div>
                                                <div className="text-right hidden md:block">
                                                    <div className="text-sm font-bold text-[#1F1F1F]">{user.tasksCompleted}</div>
                                                    <div className="text-[10px] font-sans text-gray-400 mt-0.5">契约解单</div>
                                                </div>
                                                <div className="text-right min-w-[90px]">
                                                    <div className="text-xl font-black text-[#5A2A83]">{user.compositeScore}</div>
                                                    <div className="text-[10px] font-sans text-gray-400 mt-0.5">综合加权算力</div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* 说明信息栏：大平面横向平铺 */}
                    <div className="border border-[#E8E5EC] bg-white p-6 shadow-sm">
                        <h3 className="font-bold text-sm text-[#5A2A83] mb-3 flex items-center gap-2">
                            <TrendingUp size={16} />
                            数据矩阵调度规则说明
                        </h3>
                        <div className="text-xs text-gray-500 leading-relaxed space-y-2">
                            <p><strong>综合得分计算公式：</strong> 综合得分 = (当前积分 / 10 &times; 0.3) + 本月累计成功接单数</p>
                            <p><strong>积分排行：</strong> 提取全校数据库实名账户在互助事务流中累积奖励的积分静态字段进行倒序排列。</p>
                            <p><strong>接单排行：</strong> 依据 `task_acceptance` 状态为 `2`(已完成) 关联的物理记录行数进行流式归集聚合。</p>
                            <p><strong>综合排行：</strong> 依托加权算法平衡分值，用于精准反映和激励本月在校园统一互助生态中做出实质性贡献的同学。</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}