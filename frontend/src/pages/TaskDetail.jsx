import React, { useState, useEffect } from "react";
import {
    MapPin,
    Flame,
    ArrowLeft,
    Clock,
    User,
    PhoneCall,
    Tag,
    FileText,
    Loader2
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { taskAPI } from "../services/api";

export default function TaskDetail() {
    const navigate = useNavigate();
    const { id } = useParams(); // 从路由参数获取任务ID
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [accepting, setAccepting] = useState(false); // 接单加载状态

    const [images, setImages] = useState(null);

    // 获取任务详情
    useEffect(() => {
        const fetchTaskDetail = async () => {
            if (!id) {
                navigate('/taskhall');
                return;
            }
            
            setLoading(true);
            try {
                const result = await taskAPI.getTaskDetail(id);
                if (result.code === 200 && result.data) {
                    setTask(result.data);
                    // 解析JSON格式的图片URL列表
                    try {
                        const imagesArray = result.data.images ? JSON.parse(result.data.images) : [];
                        setImages(imagesArray);
                    } catch (e) {
                        console.error('解析图片URL失败', e);
                        setImages([]);
                    }
                }
            } catch (err) {
                console.error('获取任务详情失败', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTaskDetail();
    }, [id, navigate]);

    // 处理接单
    const handleAcceptTask = async () => {
        if (!task) return;
        
        // 确认对话框
        if (!window.confirm('确定要接受这个任务吗？请确保您能够完成。')) {
            return;
        }
        
        setAccepting(true);
        try {
            const result = await taskAPI.acceptTask(task.id);
            if (result.code === 200 && result.data.success) {
                alert('接单成功！请尽快联系发布人并开始任务。');
                // 刷新任务详情，更新状态
                fetchTaskDetail();
            } else {
                alert(result.msg || '接单失败');
            }
        } catch (err) {
            console.error('接单失败', err);
            alert('系统错误，请稍后重试');
        } finally {
            setAccepting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
                <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                    <button
                        onClick={() => navigate('/taskhall')}
                        className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition"
                    >
                        <ArrowLeft size={16} />
                        返回任务列表
                    </button>
                    <div className="font-bold text-sm text-[#5A2A83] tracking-wider">
                        南京大学校园互助 · 任务详情
                    </div>
                </header>
                <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                    <div className="border border-[#E8E5EC] bg-white p-24 text-center text-[#666] text-sm flex flex-col items-center justify-center gap-3">
                        <Loader2 className="animate-spin text-[#5A2A83]" size={24} />
                        <span>正在安全同步南京大学互助凭证详情...</span>
                    </div>
                </main>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
                <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                    <button
                        onClick={() => navigate('/taskhall')}
                        className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition"
                    >
                        <ArrowLeft size={16} />
                        返回任务列表
                    </button>
                    <div className="font-bold text-sm text-[#5A2A83] tracking-wider">
                        南京大学校园互助 · 任务详情
                    </div>
                </header>
                <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                    <div className="border border-[#E8E5EC] bg-white p-24 text-center text-[#666] text-sm">
                        任务不存在或已下架
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
            {/* 顶栏框架导航 */}
            <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                <button
                    onClick={() => navigate('/taskhall')}
                    className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition"
                >
                    <ArrowLeft size={16} />
                    返回任务列表
                </button>
                <div className="font-bold text-sm text-[#5A2A83] tracking-wider">
                    南京大学校园互助 · 任务详情
                </div>
            </header>

            <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                {/* 单条任务详细信息展示页面 */}
                <div className="grid grid-cols-12 border border-[#E8E5EC] bg-white">

                    {/* 左侧：任务核心文本与要求描述 (2/3 宽度) */}
                    <div className="col-span-12 lg:col-span-8 p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-[#E8E5EC] space-y-8">

                        {/* 标题头 */}
                        <div className="pb-6 border-b border-[#E8E5EC] space-y-4">
                            <div className="flex items-center gap-3">
                                {task.isUrgent === 1 && (
                                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 text-xs font-bold">
                                        <Flame size={14} /> 加急
                                    </span>
                                )}
                                <span className="bg-[#F3EDF8] text-[#5A2A83] px-3 py-1 text-xs font-bold">
                                    {task.category}
                                </span>
                            </div>
                            <h2 className="text-3xl font-bold leading-tight text-[#1F1F1F]">
                                {task.title}
                            </h2>
                        </div>

                        {/* 核心阐述 */}
                        <div className="space-y-4">
                            <h4 className="font-bold text-base flex items-center gap-2"><FileText size={18} className="text-[#5A2A83]" /> 任务详细描述</h4>
                            <p className="text-[#333] text-base leading-relaxed bg-[#FBFAFC] p-6 border border-[#E8E5EC]">
                                {task.description}
                            </p>
                        </div>

                        {/* 具体要求说明 */}
                        {task.requirementDetail && (
                            <div className="space-y-4">
                                <h4 className="font-bold text-base flex items-center gap-2"><Tag size={18} className="text-[#5A2A83]" /> 具体要求细则说明</h4>
                                <div className="text-sm text-[#555] leading-relaxed pl-6 border-l-2 border-[#5A2A83]">
                                    {task.requirementDetail}
                                </div>
                            </div>
                        )}

                        {/* 附属网络图片占位 */}
                        {images && images.length > 0 && (
                            <div className="space-y-4 pt-4">
                                <h4 className="font-bold text-sm text-gray-400 uppercase">相关附件图片</h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {images.map((imgUrl, index) => (
                                        <div key={index} className="w-full aspect-square border border-[#E8E5EC] overflow-hidden bg-gray-50 rounded-lg">
                                            <img
                                                src={imgUrl}
                                                alt={`任务附件${index + 1}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 右侧：关键交付条件与接单动作 (1/3 宽度) */}
                    <div className="col-span-12 lg:col-span-4 p-8 md:p-12 bg-[#FAFAFA] flex flex-col justify-between">
                        <div className="space-y-8">
                            {/* 价格与报酬框 */}
                            <div className="pb-6 border-b border-[#E8E5EC]">
                                <div className="text-gray-400 text-xs">互助报酬/数额</div>
                                <div className="text-4xl font-black text-[#5A2A83] mt-2">{task.price}</div>
                            </div>

                            {/* 地点与时效参数 */}
                            <div className="space-y-4 text-sm">
                                <div className="flex items-start gap-3">
                                    <MapPin size={18} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div>
                                        <div className="font-bold">指定交接地</div>
                                        <div className="text-[#666] mt-1">{task.location}</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Clock size={18} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div>
                                        <div className="font-bold">时间区间要求</div>
                                        <div className="text-[#666] mt-1 text-xs font-mono">
                                            {task.startTime || '未填'} 至 {task.endTime || '未填'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 pt-2">
                                    <User size={18} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div>
                                        <div className="font-bold">发布学号</div>
                                        <div className="text-[#666] mt-1 font-mono text-xs">{task.publisherStuId}</div>
                                    </div>
                                </div>
                            </div>

                            {/* 联系方式框 */}
                            <div className="p-5 bg-white border border-[#E8E5EC] space-y-2">
                                <div className="text-xs text-gray-400 flex items-center gap-1.5">
                                    <PhoneCall size={12} /> 发布方预留联系通道
                                </div>
                                <div className="font-medium text-sm text-[#1F1F1F]">
                                    {task.contactInfo || "暂无独立联系方式，请使用系统在线私聊"}
                                </div>
                            </div>
                        </div>

                        {/* 接单核心响应动作 */}
                        <div className="pt-12">
                            <button
                                onClick={handleAcceptTask}
                                disabled={accepting || task.completionStatus === 1 || task.completionStatus === 2 || task.completionStatus === 3}
                                className={`w-full py-4 font-bold text-center tracking-widest transition ${
                                    accepting || task.completionStatus === 1 || task.completionStatus === 2 || task.completionStatus === 3
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-[#5A2A83] hover:bg-[#4A256D]'
                                } text-white`}
                            >
                                {accepting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="animate-spin" size={18} />
                                        处理中...
                                    </span>
                                ) : task.completionStatus === 1 || task.completionStatus === 2 ? (
                                    '已被接单'
                                ) : task.completionStatus === 3 ? (
                                    '已完成'
                                ) : (
                                    '立即接受互助任务'
                                )}
                            </button>
                            {(task.completionStatus === 1 || task.completionStatus === 2) && (
                                <p className="text-xs text-center text-gray-500 mt-2">
                                    该任务已被其他同学接受
                                </p>
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}
