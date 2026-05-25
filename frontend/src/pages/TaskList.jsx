import React, { useState, useEffect } from "react";
import {
    ClipboardList,
    MapPin,
    Flame,
    Search,
    ArrowLeft,
    Clock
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

    const categories = ["全部", "代取快递", "打印资料", "寻找队友", "学术讨论"];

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
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
            {/* 顶栏框架导航 */}
            <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition"
                >
                    <ArrowLeft size={16} />
                    返回主页看板
                </button>
                <div className="font-bold text-sm text-[#5A2A83] tracking-wider">
                    南京大学校园互助 · 任务大厅
                </div>
            </header>

            <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                <div className="space-y-8">
                    {/* 搜索与分类栏 */}
                    <div className="border border-[#E8E5EC] bg-white p-6 flex flex-col md:flex-row gap-6 items-center justify-between">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="搜索任务标题、描述..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-[#FBFAFC] border border-[#E8E5EC] text-sm focus:outline-none focus:border-[#5A2A83] transition"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2 w-full md:w-auto justify-start md:justify-end">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => handleCategoryChange(cat)}
                                    className={`px-5 py-2.5 text-sm font-bold transition ${
                                        selectedCategory === cat
                                            ? "bg-[#5A2A83] text-white"
                                            : "bg-white border border-[#E8E5EC] text-[#666] hover:bg-[#FBFAFC]"
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 任务网格实体嵌入流 */}
                    <div className="border border-[#E8E5EC] bg-white divide-y divide-[#E8E5EC]">
                        {loading ? (
                            <div className="p-16 text-center text-gray-400 font-medium">任务列表同步中...</div>
                        ) : tasks.length > 0 ? (
                            tasks.map((task) => (
                                <div
                                    key={task.id}
                                    onClick={() => navigate(`/taskhall/${task.id}`)}
                                    className="p-8 hover:bg-[#FAF8FC] transition cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                                >
                                    <div className="space-y-3 max-w-3xl">
                                        <div className="flex items-center gap-3">
                                            {task.isUrgent === 1 && (
                                                <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-2.5 py-0.5 text-xs font-bold">
                                                    <Flame size={12} /> 加急互助
                                                </span>
                                            )}
                                            <span className="bg-[#F3EDF8] text-[#5A2A83] px-2.5 py-0.5 text-xs font-bold">
                                                {task.category}
                                            </span>
                                            <span className="text-gray-400 text-xs font-mono">发布者: {task.publisherStuId}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-[#1F1F1F] hover:text-[#5A2A83] transition">
                                            {task.title}
                                        </h3>
                                        <p className="text-[#666] text-sm leading-relaxed line-clamp-2">
                                            {task.description}
                                        </p>
                                        <div className="flex items-center gap-4 text-xs text-gray-400 pt-1">
                                            <span className="flex items-center gap-1"><MapPin size={14} /> {task.location}</span>
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} /> 截止时间: {task.endTime ? task.endTime.split(' ')[1] : '待定'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-left md:text-right w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 flex md:flex-col justify-between items-center md:items-end">
                                        <div className="text-2xl font-black text-[#5A2A83]">{task.price}￥</div>
                                        <div className="text-xs font-bold border-b border-black pb-0.5 mt-2 text-gray-900 group-hover:text-[#5A2A83]">
                                            查看详情 &rarr;
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-16 text-center text-gray-400 text-sm">
                                当前大厅无正在进行的互助任务
                            </div>
                        )}
                    </div>

                    {/* 大气单线分页栏（防止列表撑满） */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 pt-4">
                            <button
                                disabled={pageNum === 1}
                                onClick={() => setPageNum(p => p - 1)}
                                className="px-4 py-2 border border-[#E8E5EC] bg-white text-sm font-bold disabled:opacity-40 hover:bg-[#FBFAFC] transition"
                            >
                                上一页
                            </button>
                            <span className="text-sm font-mono text-[#666]">{pageNum} / {totalPages}</span>
                            <button
                                disabled={pageNum === totalPages}
                                onClick={() => setPageNum(p => p + 1)}
                                className="px-4 py-2 border border-[#E8E5EC] bg-white text-sm font-bold disabled:opacity-40 hover:bg-[#FBFAFC] transition"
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
