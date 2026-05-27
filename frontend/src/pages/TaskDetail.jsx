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
    Loader2,
    ShieldAlert,
    CheckCircle2,
    Sparkles,
    Compass,
    HelpCircle // <-- 核心修复 1：补上缺少的图标引用
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { taskAPI } from "../services/api";

export default function TaskDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [accepting, setAccepting] = useState(false);
    const [images, setImages] = useState(null);

    // 静态南京大学校园全景大图，用作横幅底图
    const njuStaticBanner = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000";

    // 自定义轻量化硬核弹窗状态
    const [modal, setModal] = useState({
        show: false,
        type: 'confirm', // 'confirm' | 'success' | 'error'
        title: '',
        message: ''
    });

    // 封装刷新详情的公共方法
    const fetchTaskDetail = async () => {
        if (!id) {
            navigate('/taskhall');
            return;
        }
        try {
            const result = await taskAPI.getTaskDetail(id);
            if (result.code === 200 && result.data) {
                setTask(result.data);
                try {
                    const imgField = result.data.images;
                    const imagesArray = imgField ? JSON.parse(imgField) : [];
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

    useEffect(() => {
        setLoading(true);
        fetchTaskDetail();
    }, [id]);

    // 唤起自定义通知框
    const triggerModal = (type, title, message) => {
        setModal({ show: true, type, title, message });
    };

    // 关闭通知框
    const closeModal = () => {
        setModal(prev => ({ ...prev, show: false }));
    };

    // 触发接单预检
    const handleAcceptClick = () => {
        if (!task) return;
        triggerModal(
            'confirm',
            '确认接受互助契约',
            '接受后该任务将被锁定进入你的接单库，请确保你拥有充足的时间并在约定的时间区间内履约。'
        );
    };

    // 确认执行接单事务
    const confirmAcceptTask = async () => {
        closeModal();
        setAccepting(true);
        try {
            const result = await taskAPI.acceptTask(task.id);
            if (result.code === 200 && result.data?.success) {
                triggerModal('success', '契约达成', '接单成功！请尽快根据右侧预留的联系通道或在线私聊与发布者对接。');
                fetchTaskDetail(); // 刷新本地状态
            } else {
                triggerModal('error', '接单事务中断', result.msg || '当前任务可能已被其他节点并发锁定。');
            }
        } catch (err) {
            console.error('接单失败', err);
            triggerModal('error', '系统级异常', '网络断开或鉴权节点拒绝了请求。');
        } finally {
            setAccepting(false);
        }
    };

    // 精确收拢状态机，阻断不可交互状态
    const isButtonDisabled = () => {
        if (!task) return true;
        const status = task.completion_status ?? task.completionStatus ?? 0;
        return accepting || status > 0;
    };

    // --- 核心修复 2：对齐接单详情页的按钮文字提示，剥离发布者逻辑 ---
    const getButtonText = () => {
        if (accepting) return '正在写入事务...';
        const status = task.completion_status ?? task.completionStatus ?? 0;
        if (status === 1 || status === 2) return '任务已被锁定/执行中';
        if (status === 3 || status === 4) return '该互助已结算完成';
        return '立即接受互助任务';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
                <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                    <button onClick={() => navigate('/taskhall')} className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition">
                        <ArrowLeft size={16} /> 返回任务列表
                    </button>
                    <div className="font-bold text-sm text-[#5A2A83] tracking-wider">南京大学校园互助 · 任务详情</div>
                </header>
                <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                    <div className="border border-[#E8E5EC] bg-white p-24 text-center text-[#666] text-sm flex flex-col items-center justify-center gap-3">
                        <Loader2 className="animate-spin text-[#5A2A83]" size={24} />
                        <span className="font-mono">正在安全同步南京大学互助凭证详情...</span>
                    </div>
                </main>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16">
                <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                    <button onClick={() => navigate('/taskhall')} className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition">
                        <ArrowLeft size={16} /> 返回任务列表
                    </button>
                    <div className="font-bold text-sm text-[#5A2A83] tracking-wider">南京大学校园互助 · 任务详情</div>
                </header>
                <main className="px-6 md:px-16 pt-12 max-w-7xl mx-auto">
                    <div className="border border-[#E8E5EC] bg-white p-24 text-center text-sm font-bold text-gray-400">
                        任务不存在、凭证失效或已安全下架
                    </div>
                </main>
            </div>
        );
    }

    const currentStatus = task.completion_status ?? task.completionStatus ?? 0;

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-16 relative overflow-x-hidden">

            {/* --- SECTION 1: 沉浸式校园宣传横幅 --- */}
            <section className="relative h-[32vh] min-h-[280px] bg-gray-900 overflow-hidden">
                <img
                    src={njuStaticBanner}
                    alt="南京大学校园底图"
                    className="absolute inset-0 w-full h-full object-cover scale-105 filter saturate-[0.85] contrast-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-[#3A145E]/50 to-black/30" />
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/taskhall')}
                        className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white border border-white/10 font-bold text-xs tracking-wider transition"
                    >
                        <ArrowLeft size={14} />
                        返回任务大厅
                    </button>
                    <div className="font-bold text-sm text-white/90 tracking-wider">
                        南京大学校园互助 · 契约详述
                    </div>
                </div>

                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#5A2A83] text-white text-[10px] tracking-widest uppercase font-bold">
                                <Compass size={12} />
                                凭证详情调取成功
                            </div>
                            <h1 className="text-white text-3xl md:text-4xl font-black tracking-wide">
                                {task.title}
                            </h1>
                            <p className="text-white/70 text-xs max-w-2xl leading-relaxed font-sans">
                                请仔细审阅发布者广播的契约细节。一旦达成共识，请务必信守承诺
                            </p>
                        </div>

                        <div className="hidden md:block text-white text-right">
                            <div className="text-[10px] text-white/40 tracking-wider">系统内部节点编号</div>
                            <div className="text-xs font-bold mt-1 text-white/80 font-mono">{task.id}</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 2: 表单数据平铺区域 */}
            <main className="px-6 md:px-16 -mt-6 relative z-30 max-w-7xl mx-auto space-y-6">

                {/* 细化头部说明 */}
                <div className="border border-[#E8E5EC] bg-white p-8 md:p-10 shadow-sm flex items-center justify-between flex-wrap gap-4">
                    <div className="space-y-1">
                        <h2 className="text-lg font-bold flex items-center gap-2 text-[#1F1F1F]">
                            <Sparkles size={18} className="text-[#5A2A83]" />
                            契约数据实体
                        </h2>
                        <p className="text-[11px] text-gray-400 leading-normal">
                            发布的各项数据必须经过统一身份认证节点严格校验，以确保互助双方的正当权益。标有 <span className="text-red-500">*</span> 的项目已验证通过。
                        </p>
                    </div>
                    {currentStatus > 0 && (
                        <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-2.5 py-1 text-[11px] font-mono font-bold">
                            契约锁定状态 ID: {task.id}
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-12 border border-[#E8E5EC] bg-white shadow-sm divide-x divide-[#E8E5EC]">

                    {/* 左侧：任务描述与附图数据大平铺 */}
                    <div className="col-span-12 lg:col-span-8 p-8 md:p-12 space-y-8">
                        <div className="pb-6 border-b border-[#E8E5EC] space-y-4">
                            <div className="flex items-center gap-3">
                                {task.isUrgent === 1 && (
                                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 text-xs font-bold border border-red-100">
                                        <Flame size={14} className="text-red-600" /> 加急核心
                                    </span>
                                )}
                                <span className="bg-[#F3EDF8] text-[#5A2A83] px-3 py-1 text-xs font-bold border border-[#E8E5EC]">
                                    {task.category}
                                </span>
                                <span className="text-gray-400 text-xs font-mono bg-gray-50 px-2 py-0.5 border border-gray-200">
                                    编号: {task.id}
                                </span>
                            </div>
                            <h2 className="text-3xl font-black leading-tight text-[#1F1F1F]">
                                {task.title}
                            </h2>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-bold text-sm text-[#5A2A83] uppercase tracking-wider flex items-center gap-2">
                                <FileText size={16} /> 任务详细叙述数据
                            </h4>
                            <p className="text-[#333] text-sm leading-relaxed bg-[#FBFAFC] p-6 border border-[#E8E5EC] font-sans">
                                {task.description}
                            </p>
                        </div>

                        {task.requirementDetail && (
                            <div className="space-y-4">
                                <h4 className="font-bold text-sm text-[#5A2A83] uppercase tracking-wider flex items-center gap-2">
                                    <Tag size={16} /> 具体要求细则细化说明
                                </h4>
                                <div className="text-sm text-[#555] leading-relaxed pl-6 border-l-2 border-[#5A2A83]">
                                    {task.requirementDetail}
                                </div>
                            </div>
                        )}

                        {/* 相关附图大网格平铺 */}
                        {images && images.length > 0 && (
                            <div className="space-y-4 pt-4">
                                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest">相关契约附件快照</h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {images.map((imgUrl, index) => (
                                        <div key={index} className="w-full aspect-square border border-[#E8E5EC] bg-gray-50 overflow-hidden">
                                            <img
                                                src={imgUrl}
                                                alt={`任务附件图片 ${index + 1}`}
                                                className="w-full h-full object-cover filter contrast-[1.02] hover:scale-102 transition-transform duration-200"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 右侧：关键参数与接单调度动作 */}
                    <div className="col-span-12 lg:col-span-4 p-8 md:p-12 bg-[#FAFAFA] flex flex-col justify-between gap-12 shrink-0">
                        <div className="space-y-8">
                            <div className="pb-6 border-b border-[#E8E5EC]">
                                <div className="text-gray-400 text-xs tracking-wider">互助酬金账户发放额度</div>
                                <div className="text-4xl font-mono font-black text-[#5A2A83] mt-2">
                                    {task.price?.toString().startsWith("￥") ? task.price : `￥${task.price}`}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-x-6 gap-y-5 text-xs">
                                <div className="flex items-start gap-3">
                                    <MapPin size={16} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <div className="font-bold text-gray-400 uppercase tracking-wider">指定交付目的地 <span className="text-red-500">*</span></div>
                                        <div className="text-sm font-semibold text-[#1F1F1F]">{task.location}</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Clock size={16} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <div className="font-bold text-gray-400 uppercase tracking-wider">契约时效区间要求 <span className="text-red-500">*</span></div>
                                        <div className="text-xs font-mono text-[#1F1F1F] leading-relaxed">
                                            开始: {task.startTime || '即时'} <br/>
                                            截止: {task.endTime || '长期'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <User size={16} className="text-[#5A2A83] shrink-0 mt-0.5" />
                                    <div className="space-y-1 w-full">
                                        <div className="font-bold text-gray-400 uppercase tracking-wider">发布主体实名学号 <span className="text-red-500">*</span></div>
                                        <div className="text-xs font-mono text-[#1F1F1F] break-all">{task.publisher_stuID ?? task.publisherStuId}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 bg-white border border-[#E8E5EC] space-y-2">
                                <div className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1.5 tracking-wider">
                                    <PhoneCall size={12} /> 发布方网络关联联系通道
                                </div>
                                <div className="font-mono text-xs text-[#1F1F1F] break-all">
                                    {task.contactInfo || "暂无独立联系方式，建议启用系统内部聊聊节点接口对接"}
                                </div>
                            </div>
                        </div>

                        {/* 接单控制核心区 */}
                        <div className="space-y-3 pt-8 border-t border-[#E8E5EC]/60">
                            <div className="p-4 bg-gray-50 text-[11px] text-gray-400 font-sans leading-relaxed border border-[#E8E5EC] flex gap-2 items-start">
                                <HelpCircle size={14} className="shrink-0 text-gray-400 mt-0.5" />
                                <div>依据南京大学社区契约协议，签署契约前请全面查阅并确认上述公开实体数据。一旦达成即视为签署意向，请按时履约。</div>
                            </div>

                            <button
                                type="button"
                                onClick={handleAcceptClick}
                                disabled={isButtonDisabled()}
                                className={`w-full py-4 font-bold text-center text-sm tracking-widest transition-all
                                    ${isButtonDisabled()
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed border border-gray-300'
                                    : 'bg-[#5A2A83] hover:bg-[#431D63] text-white'
                                }
                                `}
                            >
                                {getButtonText()}
                            </button>
                            {currentStatus > 0 && (
                                <div className="p-3 bg-gray-100 border border-gray-200 text-center text-[11px] text-gray-500 font-sans leading-normal">
                                    该互助契约单据已被节点锁定（当前内部流转状态代码: {currentStatus}）
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </main>

            {/* 自定义通知弹窗组件 */}
            {modal.show && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={modal.type !== 'confirm' ? closeModal : undefined} />
                    <div className="relative w-full max-w-md bg-white border-2 border-[#1F1F1F] p-6 shadow-2xl z-10 space-y-6">
                        <div className="flex items-start gap-3">
                            {modal.type === 'confirm' && <ShieldAlert className="text-[#5A2A83] shrink-0" size={24} />}
                            {modal.type === 'success' && <CheckCircle2 className="text-green-600 shrink-0" size={24} />}
                            {modal.type === 'error' && <ShieldAlert className="text-red-600 shrink-0" size={24} />}
                            <div className="space-y-1">
                                <h3 className="text-base font-black text-[#1F1F1F] tracking-wide">{modal.title}</h3>
                                <p className="text-xs text-gray-500 leading-relaxed font-sans">{modal.message}</p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 font-bold text-xs tracking-wider">
                            {modal.type === 'confirm' ? (
                                <>
                                    <button onClick={closeModal} className="px-4 py-2.5 border border-[#E8E5EC] text-gray-600 hover:bg-gray-50 transition">取消放弃</button>
                                    <button onClick={confirmAcceptTask} className="px-5 py-2.5 bg-[#5A2A83] text-white hover:bg-[#431D63] transition">签署确认</button>
                                </>
                            ) : (
                                <button onClick={closeModal} className="px-6 py-2.5 bg-[#1F1F1F] text-white hover:bg-black transition">已知晓</button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}