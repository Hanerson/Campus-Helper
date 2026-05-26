import React, { useState, useEffect, useRef } from "react";
import {
    Mail,
    MapPin,
    GraduationCap,
    Lock,
    Save,
    FileText,
    ArrowLeft,
    LogOut,
    Trash2,
    Clock,
    Flame,
    Loader2,
    CheckCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { profileAPI, taskPublisherAPI, taskCompletionAPI } from "../services/api"; // 引入发布方API

export default function Profile() {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    // 静态南京大学校园全景大图
    const njuStaticBanner = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000";

    // 用户资料
    const [profileData, setProfileData] = useState({
        stuId: "",
        email: "",
        nickname: "",
        avatarUrl: "",
        campus: "",
        department: "",
        bio: "",
        contactWex: "",
        score: 0,
        tasksCompleted: 0,
        ranking: "暂无"
    });

    // --- "我发布的任务" 动态后端数据状态 ---
    const [myTasks, setMyTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(true);
    const [pageNum, setPageNum] = useState(1);
    const [pageSize] = useState(5); // 空间右侧紧凑，每页设置5条即可
    const [totalTasks, setTotalTasks] = useState(0);
    
    // --- "我接的任务" 相关状态 ---
    const [pendingConfirmTasks, setPendingConfirmTasks] = useState([]); // 待确认的任务（作为发布人）
    const [acceptedTasks, setAcceptedTasks] = useState([]); // 进行中的任务（作为接单人）
    const [confirmingTasks, setConfirmingTasks] = useState(new Set()); // 正在确认的任务ID集合

    // 效应一：载入个人基本资料
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const result = await profileAPI.getProfile();
                if (result.code === 200 && result.data) {
                    setProfileData({
                        ...result.data,
                        email: (result.data.stuId || localStorage.getItem("current_stuId")) + "@nju.edu.cn",
                        ranking: "暂无排名"
                    });
                }
            } catch (err) {
                console.error("获取资料失败", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    // 效应二：根据页码拉取“我发布的任务”数据
    const fetchMyTasks = async () => {
        setTasksLoading(true);
        try {
            const result = await taskPublisherAPI.getMyTasks({ pageNum, pageSize });
            if (result.code === 200 && result.data) {
                // 对应你的 Result<Map<String, Object>>，通常 PageInfo 的结果叫 list 和 total
                setMyTasks(result.data.list || []);
                setTotalTasks(result.data.total || 0);
            }
        } catch (err) {
            console.error("同步我的发布列表失败", err);
        } finally {
            setTasksLoading(false);
        }
    };

    useEffect(() => {
        fetchMyTasks();
    }, [pageNum]);

    // 效应三：获取待处理任务（登录提醒）
    useEffect(() => {
        const fetchPendingTasks = async () => {
            try {
                const result = await taskCompletionAPI.getLoginReminders();
                if (result.code === 200 && result.data) {
                    setPendingConfirmTasks(result.data.pendingConfirmTasks || []);
                    setAcceptedTasks(result.data.acceptedTasks || []);
                }
            } catch (err) {
                console.error('获取待处理任务失败', err);
            }
        };
        
        fetchPendingTasks();
    }, []);

    // 输入框修改
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    // 保存资料修改
    const handleSave = async () => {
        try {
            const result = await profileAPI.updateProfile({
                stuId: profileData.stuId,
                nickname: profileData.nickname,
                campus: profileData.campus,
                department: profileData.department,
                bio: profileData.bio,
                contactWex: profileData.contactWex
            });

            if (result.code === 200) {
                alert("个人资料更新成功！");
                setIsEditing(false);
            }
        } catch (err) {
            console.error("保存失败", err);
        }
    };

    // 头像处理
    const handleAvatarClick = () => { fileInputRef.current.click(); };
    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
            alert('请选择小于5MB的有效图片文件');
            return;
        }
        setUploading(true);
        try {
            const result = await profileAPI.uploadAvatar(file);
            if (result.code === 200 && result.data) {
                setProfileData(prev => ({ ...prev, avatarUrl: result.data }));
                alert('头像上传成功！');
            }
        } catch (err) {
            console.error('头像上传失败', err);
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    // 执行删除任务
    const handleDeleteTask = async (id, title) => {
        if (!window.confirm(`确定要撤销并彻底删除互助任务【${title}】吗？此操作无法恢复。`)) {
            return;
        }
        try {
            const result = await taskPublisherAPI.deleteTask(id);
            if (result.code === 200) {
                alert("任务删除成功");
                // 如果当前页只有一条且不为第一页，则自动退回上一页
                if (myTasks.length === 1 && pageNum > 1) {
                    setPageNum(p => p - 1);
                } else {
                    fetchMyTasks(); // 原地刷新
                }
            } else {
                alert(result.msg || "删除失败");
            }
        } catch (err) {
            console.error("删除任务异常", err);
        }
    };

    const handleLogout = () => {
        if (!window.confirm('确定要退出登录吗？')) return;
        localStorage.clear();
        navigate('/login');
    };

    // 发布人确认任务完成
    const handleConfirmTask = async (taskId) => {
        if (confirmingTasks.has(taskId)) return;
        
        try {
            setConfirmingTasks(prev => new Set([...prev, taskId]));
            
            const result = await taskCompletionAPI.confirmTaskCompletion(taskId);
            
            if (result.code === 200 && result.data.success) {
                alert(`任务完成确认成功！接单人获得 ${result.data.scoreEarned} 积分`);
                
                // 从列表中移除该任务
                setPendingConfirmTasks(prev => prev.filter(t => t.id !== taskId));
                
                // 刷新用户资料（积分可能变化）
                const profileResult = await profileAPI.getProfile();
                if (profileResult.code === 200 && profileResult.data) {
                    setProfileData(prev => ({
                        ...prev,
                        score: profileResult.data.score,
                        tasksCompleted: profileResult.data.tasksCompleted
                    }));
                }
            } else {
                alert(result.msg || '确认失败');
            }
        } catch (error) {
            console.error('确认任务完成失败:', error);
            alert('系统错误，请稍后重试');
        } finally {
            setConfirmingTasks(prev => {
                const newSet = new Set(prev);
                newSet.delete(taskId);
                return newSet;
            });
        }
    };

    // 接单人标记任务为待确认
    const handleMarkCompleted = async (taskId) => {
        try {
            const result = await taskCompletionAPI.markTaskAsPendingConfirm(taskId);
            
            if (result.code === 200 && result.data.success) {
                alert('已标记为待确认，等待发布人确认');
                
                // 更新任务状态
                setAcceptedTasks(prev => 
                    prev.map(t => 
                        t.id === taskId ? { ...t, acceptanceStatus: 1 } : t
                    )
                );
            } else {
                alert(result.msg || '操作失败');
            }
        } catch (error) {
            console.error('标记任务失败:', error);
            alert('系统错误，请稍后重试');
        }
    };

    const totalPages = Math.ceil(totalTasks / pageSize);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
                <div className="text-sm font-bold text-gray-500">同步统一身份凭证中...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans overflow-x-hidden">

            {/* --- SECTION 1: 顶部学校静态全景栏 --- */}
            <section className="relative h-[40vh] min-h-[380px] overflow-hidden bg-gray-900">
                <img src={njuStaticBanner} alt="南京大学" className="absolute inset-0 w-full h-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white font-medium text-sm transition"
                    >
                        <ArrowLeft size={16} />
                        返回主页看板
                    </button>
                </div>

                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div>
                            <h1 className="text-white text-4xl font-bold tracking-wide">{profileData.nickname} 的个人空间</h1>
                            <p className="mt-2 text-white/70 text-sm max-w-xl">诚朴雄伟 · 励学敦行 — 展现南大学子的互助风采</p>
                        </div>
                        <div className="flex gap-4 bg-black/50 backdrop-blur-xl border border-white/10 p-4 text-white">
                            <div className="px-4 border-r border-white/20">
                                <div className="text-xs text-white/50">平台总积分</div>
                                <div className="text-xl font-bold mt-1 text-yellow-400">{profileData.score}</div>
                            </div>
                            <div className="px-4">
                                <div className="text-xs text-white/50">完成互助次数</div>
                                <div className="text-xl font-bold mt-1 text-purple-300">{profileData.tasksCompleted || 0} 次</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: 主体信息栅格流 --- */}
            <main className="px-6 md:px-16 py-12 max-w-7xl mx-auto">
                <div className="grid grid-cols-12 border border-[#E8E5EC] bg-white">

                    {/* 左侧静态实名名片面板 */}
                    <div className="col-span-12 lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E8E5EC] p-8 md:p-10 bg-[#FAFAFA]">
                        <div className="flex flex-col items-center text-center pb-8 border-b border-[#E8E5EC]">
                            <div
                                className="w-24 h-24 p-0.5 border border-[#5A2A83] bg-white cursor-pointer hover:opacity-90 transition relative group"
                                onClick={handleAvatarClick}
                            >
                                <img src={profileData.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.stuId}`} alt="Avatar" className="w-full h-full object-cover" />
                                {uploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[10px]">传输中...</div>}
                            </div>
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                            <h2 className="text-xl font-bold mt-4">{profileData.nickname}</h2>
                            <p className="text-gray-400 text-xs mt-1 font-mono">ID: {profileData.stuId}</p>
                        </div>

                        <div className="py-6 space-y-4 border-b border-[#E8E5EC] text-xs text-[#444]">
                            <div className="flex items-center gap-3"><GraduationCap size={16} className="text-[#5A2A83]" /><span>院系：{profileData.department || "未指定"}</span></div>
                            <div className="flex items-center gap-3"><MapPin size={16} className="text-[#5A2A83]" /><span>常驻：{profileData.campus || "未指定"}</span></div>
                            <div className="flex items-center gap-3"><Mail size={16} className="text-[#5A2A83]" /><span className="font-mono">{profileData.email}</span></div>
                        </div>

                        <div className="pt-6">
                            <h3 className="text-xs font-bold text-gray-400 mb-3 flex items-center gap-2"><Lock size={14} />凭证安全与状态</h3>
                            <div className="space-y-2 text-xs">
                                <div className="p-3.5 bg-white border border-[#E8E5EC] flex justify-between items-center">
                                    <div><span className="text-gray-400 block text-[10px]">实名认证</span><span className="font-bold">南大统一身份认证</span></div>
                                </div>
                                <div className="p-3.5 bg-white border border-[#E8E5EC] flex justify-between items-center">
                                    <div><span className="text-gray-400 block text-[10px]">统一密码</span><span className="font-mono text-gray-300">••••••••</span></div>
                                    <button className="text-[#5A2A83] font-bold">修改</button>
                                </div>
                                <div className="p-3.5 bg-white border border-[#E8E5EC] flex justify-between items-center">
                                    <span className="font-medium text-green-600">正常联通</span>
                                    <button onClick={handleLogout} className="text-red-600 font-bold flex items-center gap-1"><LogOut size={12} />退出</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 右侧：自由编辑资料 + 【我发布的任务】 */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col">

                        {/* 编辑名片区域 */}
                        <div className="p-8 md:p-10 border-b border-[#E8E5EC]">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8E5EC]">
                                <div>
                                    <h3 className="text-xl font-bold">公开自由名片</h3>
                                    <p className="text-xs text-gray-400 mt-1">控制你在互助大厅内被其他同学检索时的视觉名片</p>
                                </div>
                                {isEditing ? (
                                    <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 bg-[#5A2A83] text-white font-bold text-xs transition"><Save size={14} />保存修改</button>
                                ) : (
                                    <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-5 py-2 border border-[#5A2A83] text-[#5A2A83] font-bold text-xs hover:bg-[#FAF8FC] transition"><FileText size={14} />编辑资料</button>
                                )}
                            </div>

                            <div className="space-y-4 text-xs">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-bold mb-1.5">空间昵称</label>
                                        <input type="text" name="nickname" disabled={!isEditing} value={profileData.nickname} onChange={handleInputChange} className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-3 py-2.5 disabled:opacity-60" />
                                    </div>
                                    <div>
                                        <label className="block font-bold mb-1.5">联系微信 (仅接单方可见)</label>
                                        <input type="text" name="contactWex" disabled={!isEditing} value={profileData.contactWex || ''} onChange={handleInputChange} className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-3 py-2.5 disabled:opacity-60" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-bold mb-1.5">常驻校区</label>
                                        <input type="text" name="campus" disabled={!isEditing} value={profileData.campus || ''} onChange={handleInputChange} className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-3 py-2.5 disabled:opacity-60" />
                                    </div>
                                    <div>
                                        <label className="block font-bold mb-1.5">就读院系</label>
                                        <input type="text" name="department" disabled={!isEditing} value={profileData.department || ''} onChange={handleInputChange} className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-3 py-2.5 disabled:opacity-60" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block font-bold mb-1.5">长简介/个性签名说明</label>
                                    <textarea name="bio" disabled={!isEditing} rows="3" value={profileData.bio || ''} onChange={handleInputChange} className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-3 py-2.5 disabled:opacity-60 resize-none leading-relaxed" />
                                </div>
                            </div>
                        </div>

                        {/* 待确认完成的任务（作为发布人） */}
                        {pendingConfirmTasks.length > 0 && (
                            <div className="p-8 md:p-10 border-b border-[#E8E5EC] bg-green-50/30">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold tracking-wide flex items-center gap-2">
                                        <CheckCircle size={18} className="text-green-600" />
                                        待确认完成的任务 ({pendingConfirmTasks.length})
                                    </h3>
                                </div>
                                <p className="text-xs text-gray-600 mb-4">以下任务的接单人已标记完成，请确认后为他们结算积分</p>

                                <div className="space-y-3">
                                    {pendingConfirmTasks.map((task) => (
                                        <div
                                            key={task.id}
                                            className="border border-green-200 bg-white rounded-lg p-4 hover:border-green-400 transition-colors"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        {task.isUrgent === 1 && (
                                                            <span className="bg-red-50 text-red-600 px-1.5 py-0.5 text-[10px] font-bold flex items-center gap-0.5">
                                                                <Flame size={10} /> 加急
                                                            </span>
                                                        )}
                                                        <span className="bg-[#F3EDF8] text-[#5A2A83] px-1.5 py-0.5 text-[10px] font-bold">
                                                            {task.category}
                                                        </span>
                                                        <span className="text-xs font-bold text-[#5A2A83] font-mono">{task.price}</span>
                                                    </div>
                                                    <h4
                                                        onClick={() => navigate(`/taskhall/${task.id}`)}
                                                        className="text-sm font-bold text-[#1F1F1F] hover:text-[#5A2A83] transition cursor-pointer"
                                                    >
                                                        {task.title}
                                                    </h4>
                                                    <div className="flex items-center gap-4 text-[11px] text-gray-500">
                                                        <span>接单人: {task.accepterStuId}</span>
                                                        <span className="flex items-center gap-1"><MapPin size={12} /> {task.location}</span>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => handleConfirmTask(task.id)}
                                                    disabled={confirmingTasks.has(task.id)}
                                                    className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                                >
                                                    {confirmingTasks.has(task.id) ? '处理中...' : '确认完成'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 进行中的任务（作为接单人） */}
                        {acceptedTasks.length > 0 && (
                            <div className="p-8 md:p-10 border-b border-[#E8E5EC] bg-blue-50/30">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold tracking-wide flex items-center gap-2">
                                        <Clock size={18} className="text-blue-600" />
                                        我接受的任务 ({acceptedTasks.length})
                                    </h3>
                                </div>
                                <p className="text-xs text-gray-600 mb-4">完成后请点击“标记完成”，等待发布人确认</p>

                                <div className="space-y-3">
                                    {acceptedTasks.map((task) => {
                                        const isPendingConfirm = task.acceptanceStatus === 1;
                                        
                                        return (
                                            <div
                                                key={task.id}
                                                className="border border-blue-200 bg-white rounded-lg p-4 hover:border-blue-400 transition-colors"
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {task.isUrgent === 1 && (
                                                                <span className="bg-red-50 text-red-600 px-1.5 py-0.5 text-[10px] font-bold flex items-center gap-0.5">
                                                                    <Flame size={10} /> 加急
                                                                </span>
                                                            )}
                                                            <span className="bg-[#F3EDF8] text-[#5A2A83] px-1.5 py-0.5 text-[10px] font-bold">
                                                                {task.category}
                                                            </span>
                                                            <span className="text-xs font-bold text-[#5A2A83] font-mono">{task.price}</span>
                                                            {isPendingConfirm ? (
                                                                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded">
                                                                    待确认
                                                                </span>
                                                            ) : (
                                                                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                                                                    进行中
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h4
                                                            onClick={() => navigate(`/taskhall/${task.id}`)}
                                                            className="text-sm font-bold text-[#1F1F1F] hover:text-[#5A2A83] transition cursor-pointer"
                                                        >
                                                            {task.title}
                                                        </h4>
                                                        <div className="flex items-center gap-4 text-[11px] text-gray-500">
                                                            <span>发布人: {task.publisherStuId}</span>
                                                            <span className="flex items-center gap-1"><MapPin size={12} /> {task.location}</span>
                                                        </div>
                                                    </div>

                                                    {!isPendingConfirm && (
                                                        <button
                                                            onClick={() => handleMarkCompleted(task.id)}
                                                            className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 transition-colors whitespace-nowrap"
                                                        >
                                                            标记完成
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 改造点：【我发布的任务】中心看板 */}
                        <div className="p-8 md:p-10 flex-1 bg-[#FCFCFB] flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold tracking-wide flex items-center gap-2">
                                        <FileText size={18} className="text-[#5A2A83]" />
                                        我发布的互助任务 ({totalTasks})
                                    </h3>
                                    <button
                                        onClick={() => navigate('/taskpublisher')}
                                        className="flex items-center gap-2 px-4 py-2 bg-[#5A2A83] text-white font-bold text-xs hover:bg-[#4A256D] transition"
                                    >
                                        + 发布新任务
                                    </button>
                                </div>

                                <div className="border-t border-[#E8E5EC] divide-y divide-[#E8E5EC]">
                                    {tasksLoading ? (
                                        <div className="py-12 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                                            <Loader2 className="animate-spin text-[#5A2A83]" size={14} />
                                            正在调取后台发布清单...
                                        </div>
                                    ) : myTasks.length > 0 ? (
                                        myTasks.map((task) => (
                                            <div
                                                key={task.id}
                                                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white px-2 transition-colors group"
                                            >
                                                <div className="space-y-1.5 max-w-xl">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        {task.isUrgent === 1 && (
                                                            <span className="bg-red-50 text-red-600 px-1.5 py-0.5 text-[10px] font-bold flex items-center gap-0.5">
                                                                <Flame size={10} /> 加急
                                                            </span>
                                                        )}
                                                        <span className="bg-[#F3EDF8] text-[#5A2A83] px-1.5 py-0.5 text-[10px] font-bold">
                                                            {task.category}
                                                        </span>
                                                        <span className="text-xs font-bold text-[#5A2A83] font-mono">{task.price}</span>
                                                    </div>
                                                    <h4
                                                        onClick={() => navigate(`/taskhall/${task.id}`)}
                                                        className="text-sm font-bold text-[#1F1F1F] hover:text-[#5A2A83] transition cursor-pointer"
                                                    >
                                                        {task.title}
                                                    </h4>
                                                    <div className="flex items-center gap-4 text-[11px] text-gray-400">
                                                        <span className="flex items-center gap-1"><MapPin size={12} /> {task.location}</span>
                                                        <span className="flex items-center gap-1"><Clock size={12} /> 截止: {task.endTime ? new Date(task.endTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '未设置'}</span>
                                                    </div>
                                                </div>

                                                {/* 操作管理区：直接挂接后端控制器动作 */}
                                                <div className="flex items-center gap-3 self-end sm:self-center">
                                                    <button
                                                        onClick={() => navigate(`/taskpublisher/${task.id}`)}
                                                        className="px-3 py-1.5 border border-[#E8E5EC] text-xs font-medium bg-white text-gray-600 hover:border-black transition"
                                                    >
                                                        编辑任务
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/taskhall/${task.id}`)}
                                                        className="px-3 py-1.5 border border-[#E8E5EC] text-xs font-medium bg-white text-gray-600 hover:border-black transition"
                                                    >
                                                        查看详情
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteTask(task.id, task.title)}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                                                        title="撤销并删除该任务"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-12 text-center text-xs text-gray-400">
                                            你目前还没有在校园Helper上发布过任何互助任务。
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 紧凑单线分页条 */}
                            {totalPages > 1 && (
                                <div className="flex justify-end items-center gap-3 pt-6 border-t border-[#E8E5EC]/60">
                                    <button
                                        disabled={pageNum === 1}
                                        onClick={() => setPageNum(p => p - 1)}
                                        className="px-2.5 py-1 border border-[#E8E5EC] text-[11px] font-bold disabled:opacity-30 bg-white"
                                    >
                                        &larr;
                                    </button>
                                    <span className="text-[11px] font-mono text-[#666]">{pageNum} / {totalPages}</span>
                                    <button
                                        disabled={pageNum === totalPages}
                                        onClick={() => setPageNum(p => p + 1)}
                                        className="px-2.5 py-1 border border-[#E8E5EC] text-[11px] font-bold disabled:opacity-30 bg-white"
                                    >
                                        &rarr;
                                    </button>
                                </div>
                            )}

                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}