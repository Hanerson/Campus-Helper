import React, { useState, useEffect } from "react";
import {
    MapPin,
    Flame,
    Search,
    ArrowLeft,
    Clock,
    Compass,
    Layers,
    Loader2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { taskAPI } from "../services/api";

export default function TaskList() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("全部");
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    // 分页相关
    const [pageNum, setPageNum] = useState(1);
    const [pageSize] = useState(10);
    const [total, setTotal] = useState(0);

    const categories = ["全部", "代取快递", "打印资料", "寻找队友", "学术讨论", "其他事务"];

    // 静态南京大学校园大厅背景大图
    const njuStaticBanner = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000";

    // 获取任务列表
    useEffect(() => {
        const fetchTasks = async () => {
            setLoading(true);
            try {
                let result;
                if (searchTerm) {
                    result = await taskAPI.searchTasks(searchTerm, { pageNum, pageSize });
                } else if (selectedCategory !== "全部") {
                    result = await taskAPI.getTasksByCategory(selectedCategory, { pageNum, pageSize });
                } else {
                    result = await taskAPI.getTaskList({ pageNum, pageSize });
                }

                if (result.code === 200 && result.data) {
                    setTasks(result.data.list || []);
                    setTotal(result.data.total || 0);
                }
            } catch (err) {
                console.error('获取任务列表失败', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, [searchTerm, selectedCategory, pageNum]);

    // 处理搜索
    const handleSearch = (value) => {
        setSearchTerm(value);
        setPageNum(1);
    };

    // 处理分类选择
    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        setPageNum(1);
    };

    const totalPages = Math.ceil(total / pageSize);

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-20 overflow-x-hidden">

            {/* --- SECTION 1: 沉浸式校园宣传大厅看板流 --- */}
            <section className="relative h-[32vh] min-h-[280px] bg-gray-900 overflow-hidden">
                <img
                    src={njuStaticBanner}
                    alt="南京大学校园背景"
                    className="absolute inset-0 w-full h-full object-cover scale-105 filter saturate-[0.85] contrast-[1.05]"
                />
                {/* 南大官方紫渐变遮罩层 */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-[#3A145E]/50 to-black/30" />
                {/* 绝对网格几何线装饰 */}
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

                {/* 操作导航区 */}
                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white border border-white/10 font-bold text-xs tracking-wider transition"
                    >
                        <ArrowLeft size={14} />
                        返回主页看板
                    </button>
                </div>

                {/* 海报文案核心区 */}
                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#5A2A83] text-white text-[10px] tracking-widest uppercase font-bold">
                                <Compass size={12} />
                                统一身份认证互助节点
                            </div>
                            <h1 className="text-white text-3xl md:text-4xl font-black tracking-wide">
                                南京大学校园互助 · 任务大厅
                            </h1>
                            <p className="text-white/70 text-xs max-w-2xl leading-relaxed font-sans">
                                诚朴雄伟 · 励学敦行。当前看板实时挂载全校实名认证同学发起的互助事务契约。请秉持互助共享精神，按需认领。
                            </p>
                        </div>

                        {/* 动态同步大厅全局参数 */}
                        <div className="hidden md:block text-white text-right font-mono border-l border-white/20 pl-6">
                            <div className="text-[10px] text-white/40 tracking-wider">实时挂载任务数</div>
                            <div className="text-xl font-black mt-1 text-[#F3EDF8]">{total} 单</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: 搜索与核心流平铺区域（最大宽度升级至 7xl） --- */}
            <main className="px-6 md:px-16 -mt-6 relative z-30 max-w-7xl mx-auto">
                <div className="space-y-6">

                    {/* 搜索与分类控制台：在展宽布局下更显舒展 */}
                    <div className="border border-[#E8E5EC] bg-white p-6 shadow-sm flex flex-col lg:flex-row gap-6 items-center justify-between">
                        <div className="relative w-full lg:w-96">
                            <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="全局检索互助标题、事务描述..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-[#FBFAFC] border border-[#E8E5EC] text-sm focus:outline-none focus:border-[#5A2A83] transition"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-end">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => handleCategoryChange(cat)}
                                    className={`px-5 py-2.5 text-sm font-bold transition border ${
                                        selectedCategory === cat
                                            ? "bg-[#5A2A83] border-[#5A2A83] text-white"
                                            : "bg-white border-[#E8E5EC] text-[#666] hover:bg-[#FBFAFC]"
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 任务网格实体嵌入流：平铺宽度拓宽，两侧信息大跨度拉伸 */}
                    <div className="border border-[#E8E5EC] bg-white divide-y divide-[#E8E5EC] shadow-sm">
                        {loading ? (
                            <div className="p-24 text-center">
                                <Loader2 className="animate-spin text-[#5A2A83] mx-auto mb-4" size={32} />
                                <div className="text-sm font-bold text-gray-400">正在调取公共互助大厅任务队列...</div>
                            </div>
                        ) : tasks.length > 0 ? (
                            tasks.map((task) => (
                                <div
                                    key={task.id}
                                    onClick={() => navigate(`/taskhall/${task.id}`)}
                                    className="p-8 hover:bg-[#FAF8FC] transition cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
                                >
                                    {/* 左侧数据体：依靠 7xl 的横向跨度，文字叙述可以更加平铺舒展 */}
                                    <div className="space-y-3 flex-1">
                                        <div className="flex flex-wrap items-center gap-3">
                                            {task.isUrgent === 1 && (
                                                <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-100 px-2.5 py-0.5 text-xs font-bold">
                                                    <Flame size={12} className="text-red-600" /> 高优先级加急
                                                </span>
                                            )}
                                            <span className="bg-[#F3EDF8] text-[#5A2A83] border border-[#E8E5EC] px-2.5 py-0.5 text-xs font-bold">
                                                {task.category}
                                            </span>
                                            <span className="text-gray-400 text-xs font-mono bg-gray-50 px-2 py-0.5 border border-gray-200">
                                                学号: {task.publisherStuId}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-[#1F1F1F] hover:text-[#5A2A83] transition">
                                            {task.title}
                                        </h3>
                                        <p className="text-[#666] text-sm leading-relaxed line-clamp-2 pr-4">
                                            {task.description}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-400 pt-1">
                                            <span className="flex items-center gap-1.5 text-gray-500 font-medium">
                                                <MapPin size={14} className="text-[#5A2A83]" />
                                                交接地点：{task.location}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock size={14} />
                                                最终截止：{task.endTime ? task.endTime : '未设定'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* 右侧对齐块：横向大版面下清晰割离，重点突出酬劳 */}
                                    <div className="text-left md:text-right w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 flex md:flex-col justify-between items-center md:items-end shrink-0 gap-2">
                                        <div className="text-2xl font-black text-[#5A2A83] tracking-tight">
                                            {task.price.startsWith("￥") ? task.price : `￥${task.price}`}
                                        </div>
                                        <div className="text-xs font-bold border-b border-black pb-0.5 mt-2 text-gray-950 flex items-center gap-1">
                                            介入详情审查 &rarr;
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-24 text-center text-gray-400 text-sm flex flex-col items-center justify-center gap-3">
                                <Layers size={32} className="text-gray-300" />
                                <div>当前任务流池为空，无正在广播的互助事件。</div>
                            </div>
                        )}
                    </div>

                    {/* 大气单线分页栏 */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 pt-6">
                            <button
                                disabled={pageNum === 1}
                                onClick={() => setPageNum(p => p - 1)}
                                className="px-5 py-2.5 border border-[#E8E5EC] bg-white text-sm font-bold disabled:opacity-40 hover:bg-[#FBFAFC] transition shadow-sm"
                            >
                                上一页
                            </button>
                            <span className="text-sm font-mono text-[#666] bg-white px-4 py-2 border border-[#E8E5EC]">
                                {pageNum} / {totalPages}
                            </span>
                            <button
                                disabled={pageNum === totalPages}
                                onClick={() => setPageNum(p => p + 1)}
                                className="px-5 py-2.5 border border-[#E8E5EC] bg-white text-sm font-bold disabled:opacity-40 hover:bg-[#FBFAFC] transition shadow-sm"
                            >
                                下一页
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}