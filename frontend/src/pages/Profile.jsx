import React, { useState, useEffect, useRef } from "react";
import {
    User,
    Mail,
    MapPin,
    GraduationCap,
    Lock,
    Eye,
    Save,
    FileText,
    History,
    ArrowLeft,
    LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { profileAPI } from "../services/api";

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
        campus: "",
        department: "",
        bio: "",
        contactWex: "",
        score: 0,
        completed: 0,
        ranking: "暂无"
    });

    // 活动轨迹（后端未实现，使用模拟数据）
    const userActivities = [
        { type: "发布", title: "代取计算机系馆实验模型零件", status: "已完成", time: "2天前" },
        { type: "接单", title: "鼓楼校区帮忙打印课程论文", status: "进行中", time: "今天 09:30" },
        { type: "系统", title: "荣登本月活跃贡献榜榜首", status: "荣誉", time: "1周前" }
    ];

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const result = await profileAPI.getProfile();
                
                if (result.code === 200 && result.data) {
                    setProfileData({
                        ...result.data,
                        email: localStorage.getItem("current_stuId") + "@nju.edu.cn", // 模拟邮箱
                        ranking: "暂无排名" // 后端未提供排名接口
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

    // 输入框修改
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    // 保存修改到后端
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

    // 处理头像点击事件
    const handleAvatarClick = () => {
        fileInputRef.current.click();
    };

    // 处理头像上传
    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 验证文件类型
        if (!file.type.startsWith('image/')) {
            alert('请选择图片文件');
            return;
        }

        // 验证文件大小（限制5MB）
        if (file.size > 5 * 1024 * 1024) {
            alert('图片大小不能超过5MB');
            return;
        }

        setUploading(true);
        try {
            const result = await profileAPI.uploadAvatar(file);
            
            if (result.code === 200 && result.data) {
                // 更新本地状态
                setProfileData(prev => ({
                    ...prev,
                    avatarUrl: result.data
                }));
                alert('头像上传成功！');
            }
        } catch (err) {
            console.error('头像上传失败', err);
            alert('头像上传失败，请重试');
        } finally {
            setUploading(false);
            // 清空input，允许重复选择同一文件
            e.target.value = '';
        }
    };

    // 处理登出
    const handleLogout = () => {
        if (!window.confirm('确定要退出登录吗？')) {
            return;
        }

        // 清除本地存储的 token 和用户信息
        localStorage.removeItem('nju_auth_token');
        localStorage.removeItem('current_stuId');
        
        // 跳转到登录页
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
                <div className="text-lg text-gray-500">加载中...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans overflow-x-hidden">

            {/* --- SECTION 1: 顶部大幅学校静态宣传区 --- */}
            <section className="relative h-[40vh] min-h-[400px] overflow-hidden bg-gray-900">
                <img
                    src={njuStaticBanner}
                    alt="南京大学校园全景"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

                {/* 顶部操作栏 */}
                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white font-medium text-sm transition"
                    >
                        <ArrowLeft size={16} />
                        返回主页看板
                    </button>
                    <div className="text-white/80 font-semibold text-sm tracking-widest hidden md:block">
                        南京大学校园互助平台 · 个人空间
                    </div>
                </div>

                {/* 底部信息 */}
                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-16">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div>
                            <h1 className="text-white text-4xl md:text-5xl font-bold tracking-wide">
                                {profileData.nickname} 的个人空间
                            </h1>
                            <p className="mt-3 text-white/80 text-base max-w-2xl">
                                诚朴雄伟 · 励学敦行 — 展现南大学子的互助风采
                            </p>
                        </div>

                        <div className="flex gap-4 bg-black/40 backdrop-blur-xl border border-white/10 p-4 text-white">
                            <div className="px-4 border-r border-white/20">
                                <div className="text-xs text-white/60">平台总积分</div>
                                <div className="text-xl font-bold mt-1 text-yellow-400">{profileData.score}</div>
                            </div>
                            <div className="px-4">
                                <div className="text-xs text-white/60">本月活跃排行</div>
                                <div className="text-xl font-bold mt-1 text-purple-300">{profileData.ranking}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: 主内容区 --- */}
            <main className="px-6 md:px-16 py-12 max-w-7xl mx-auto">
                <div className="grid grid-cols-12 border border-[#E8E5EC] bg-white">

                    {/* 左侧名片 */}
                    <div className="col-span-12 lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E8E5EC] p-8 md:p-10 bg-[#FAFAFA]">
                        <div className="flex flex-col items-center text-center pb-8 border-b border-[#E8E5EC]">
                            <div 
                                className="w-28 h-28 p-1 border border-[#5A2A83] bg-white cursor-pointer hover:opacity-80 transition relative group"
                                onClick={handleAvatarClick}
                                title="点击更换头像"
                            >
                                <img
                                    src={profileData.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.stuId}`}
                                    alt="头像"
                                    className="w-full h-full object-cover"
                                />
                                {uploading && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                        <div className="text-white text-xs">上传中...</div>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <span className="text-white text-xs font-medium">更换头像</span>
                                </div>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                            <h2 className="text-2xl font-bold mt-4">{profileData.nickname}</h2>
                            <p className="text-[#666] text-sm mt-1">学号：{profileData.stuId}</p>
                        </div>

                        <div className="py-8 space-y-4 border-b border-[#E8E5EC] text-sm text-[#333]">
                            <div className="flex items-center gap-4">
                                <GraduationCap size={18} className="text-[#5A2A83] shrink-0" />
                                <span>院系：{profileData.department || "未设置"}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <MapPin size={18} className="text-[#5A2A83] shrink-0" />
                                <span>常驻：{profileData.campus || "未设置"}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Mail size={18} className="text-[#5A2A83] shrink-0" />
                                <span className="font-mono break-all">{profileData.email}</span>
                            </div>
                        </div>

                        <div className="pt-8">
                            <h3 className="text-sm font-bold text-[#1F1F1F] mb-4 flex items-center gap-2">
                                <Lock size={16} className="text-[#888]" />
                                核心账户安全信息
                            </h3>
                            <div className="space-y-3">
                                <div className="p-4 bg-white border border-[#E8E5EC] flex justify-between items-center text-sm">
                                    <div>
                                        <div className="text-gray-500 text-xs">实名关联状态</div>
                                        <div className="mt-1 font-semibold">已通过南大统一身份认证</div>
                                    </div>
                                </div>
                                <div className="p-4 bg-white border border-[#E8E5EC] flex justify-between items-center text-sm">
                                    <div>
                                        <div className="text-gray-500 text-xs">账户登录密码</div>
                                        <div className="mt-1 font-mono text-gray-400">••••••••••••••••</div>
                                    </div>
                                    <button className="text-xs text-[#5A2A83] font-bold hover:underline flex items-center gap-1">
                                        <Eye size={12} /> 修改密码
                                    </button>
                                </div>
                                <div className="p-4 bg-white border border-[#E8E5EC] flex justify-between items-center text-sm">
                                    <div>
                                        <div className="text-gray-500 text-xs">当前登录状态</div>
                                        <div className="mt-1 font-semibold text-green-600">已登录</div>
                                    </div>
                                    <button 
                                        onClick={handleLogout}
                                        className="text-xs text-red-600 font-bold hover:underline flex items-center gap-1"
                                    >
                                        <LogOut size={12} /> 退出登录
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 右侧编辑区 */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                        <div className="p-8 md:p-10 border-b border-[#E8E5EC]">
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E8E5EC]">
                                <div>
                                    <h3 className="text-2xl font-bold">自由空间展示资料</h3>
                                    <p className="text-sm text-[#666] mt-1">设置在校园任务大厅、即时聊天的公开名片信息</p>
                                </div>
                                {isEditing ? (
                                    <button
                                        onClick={handleSave}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-[#5A2A83] text-white font-bold text-sm hover:bg-[#4A256D] transition"
                                    >
                                        <Save size={16} />
                                        保存空间修改
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center gap-2 px-6 py-2.5 border-2 border-[#5A2A83] text-[#5A2A83] font-bold text-sm hover:bg-[#FAF8FC] transition"
                                    >
                                        <FileText size={16} />
                                        编辑空间名片
                                    </button>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold mb-2">空间展示昵称</label>
                                        <input
                                            type="text"
                                            name="nickname"
                                            disabled={!isEditing}
                                            value={profileData.nickname}
                                            onChange={handleInputChange}
                                            className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm font-medium focus:outline-none focus:border-[#5A2A83] disabled:opacity-60 transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold mb-2">备用联系微信 (仅接单同学可见)</label>
                                        <input
                                            type="text"
                                            name="contactWex"
                                            disabled={!isEditing}
                                            value={profileData.contactWex}
                                            onChange={handleInputChange}
                                            className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] disabled:opacity-60 transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">校区</label>
                                    <input
                                        type="text"
                                        name="campus"
                                        disabled={!isEditing}
                                        value={profileData.campus}
                                        onChange={handleInputChange}
                                        className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] disabled:opacity-60 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">院系</label>
                                    <input
                                        type="text"
                                        name="department"
                                        disabled={!isEditing}
                                        value={profileData.department}
                                        onChange={handleInputChange}
                                        className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] disabled:opacity-60 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">个性签名 / 空间长简介说明</label>
                                    <textarea
                                        name="bio"
                                        disabled={!isEditing}
                                        rows="4"
                                        value={profileData.bio}
                                        onChange={handleInputChange}
                                        className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#5A2A83] disabled:opacity-60 resize-none transition"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 互助轨迹 */}
                        <div className="p-8 md:p-10 flex-1 bg-[#FCFCFB]">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <History size={18} className="text-[#5A2A83]" />
                                近期互助轨迹动态
                            </h3>
                            <div className="space-y-0 border-t border-[#E8E5EC]">
                                {userActivities.map((act, index) => (
                                    <div key={index} className="py-5 border-b border-[#E8E5EC] flex items-center justify-between text-sm hover:bg-white transition-colors px-2">
                                        <div className="flex items-center gap-4">
                                            <span className={`px-2 py-0.5 text-xs font-bold ${
                                                act.type === "发布" ? "bg-purple-50 text-[#5A2A83]" :
                                                    act.type === "接单" ? "bg-blue-50 text-blue-600" : "bg-yellow-50 text-yellow-700"
                                            }`}>
                                                {act.type}
                                            </span>
                                            <span className="font-medium text-[#333]">{act.title}</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-gray-400">
                                            <span>{act.status}</span>
                                            <span className="text-xs font-mono">{act.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}