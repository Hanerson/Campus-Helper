import React, { useState, useRef } from "react";
import {
    ArrowLeft,
    Sparkles,
    MapPin,
    DollarSign,
    Clock,
    Flame,
    Tag,
    FileText,
    HelpCircle,
    Loader2,
    Mail,
    Image as ImageIcon,
    X,
    Upload
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { taskPublisherAPI } from "../services/api"; // 确保你在 api.js 中导出了此模块

export default function TaskPublisher() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [uploadingImages, setUploadingImages] = useState(false);
    const fileInputRef = useRef(null);

    // 严密对齐后端 Task 实体类的核心字段
    // 注意：publisherStuId 由后端从 JWT Token 自动获取，无需前端传递
    const [taskForm, setTaskForm] = useState({
        title: "",
        description: "",
        location: "",
        price: "",
        category: "代取快递", // 默认选中高频分类
        isUrgent: 0,          // 0为普通，1为加急
        contactInfo: "",      // 联系方式（微信/电话）
        requirementDetail: "",
        startTime: "",
        endTime: "",
        images: []            // 附件图片URL数组（支持多张图片）
    });

    const categories = ["代取快递", "打印资料", "寻找队友", "学术讨论", "其他事务"];

    // 统一处理表单变动
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setTaskForm(prev => ({ ...prev, [name]: value }));
    };

    // 处理加急状态切换
    const toggleUrgent = () => {
        setTaskForm(prev => ({ ...prev, isUrgent: prev.isUrgent === 1 ? 0 : 1 }));
    };

    // 处理图片选择与上传
    const handleImageSelect = async (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;
        
        // 检查总数是否超过9张
        if (taskForm.images.length + files.length > 9) {
            alert('最多只能上传9张图片');
            return;
        }
        
        setUploadingImages(true);
        try {
            const result = await taskPublisherAPI.uploadTaskImages(files);
            if (result.code === 200 && result.data) {
                // 将新上传的图片URL添加到数组中
                setTaskForm(prev => ({
                    ...prev,
                    images: [...prev.images, ...result.data]
                }));
                alert(`成功上传 ${result.data.length} 张图片`);
            }
        } catch (err) {
            console.error('图片上传失败', err);
            alert('图片上传失败，请重试');
        } finally {
            setUploadingImages(false);
            e.target.value = ''; // 清空input，允许重复选择同一文件
        }
    };

    // 删除已上传的图片
    const removeImage = (index) => {
        setTaskForm(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    // 表单提交：对接后端 /task/publisher/publish
    const handleSubmit = async (e) => {
        e.preventDefault();

        // 基础工程表单验证
        if (!taskForm.title.trim()) return alert("请填写互助任务标题");
        if (!taskForm.description.trim()) return alert("请简要描述任务内容");
        if (!taskForm.location.trim()) return alert("请指定明确的交付/接头地点");
        if (!taskForm.price.trim()) return alert("请设定互助报酬数额");
        if (!taskForm.contactInfo.trim()) return alert("请填写联系方式，方便接单同学与你联系");

        setSubmitting(true);
        try {
            // 构造符合后端数据库规范的 Payload
            const payload = {
                ...taskForm,
                // 确保价格报酬携带统一前缀
                price: taskForm.price.startsWith("￥") ? taskForm.price : `￥${taskForm.price}`,
                // 格式化时间，如果用户未填，则留空交给后端处理
                startTime: taskForm.startTime ? taskForm.startTime.replace("T", " ") + ":00" : null,
                endTime: taskForm.endTime ? taskForm.endTime.replace("T", " ") + ":00" : null,
                // 将图片数组转换为JSON字符串存储到数据库
                images: taskForm.images.length > 0 ? JSON.stringify(taskForm.images) : null,
            };

            const result = await taskPublisherAPI.publishTask(payload);

            if (result.code === 200) {
                alert("互助凭证发布成功！正在并入校园任务大厅流...");
                navigate("/taskhall"); // 成功后无缝切回大厅
            } else {
                alert(result.msg || "发布失败，请检查网络或登录状态");
            }
        } catch (err) {
            console.error("发布任务异常:", err);
            alert("服务器联通失败，请稍后重试");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-20">

            {/* 顶栏框架导航 */}
            <header className="h-20 px-6 md:px-16 flex items-center justify-between border-b border-[#E8E5EC] bg-white sticky top-0 z-50">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-sm font-bold text-[#666] hover:text-[#5A2A83] transition"
                >
                    <ArrowLeft size={16} />
                    放弃并返回
                </button>
                <div className="font-bold text-sm text-[#5A2A83] tracking-wider">
                    南京大学校园互助 · 建立新互助凭证
                </div>
            </header>

            <main className="px-6 md:px-16 pt-12 max-w-4xl mx-auto">
                <div className="border border-[#E8E5EC] bg-white">

                    {/* 表单宣导页眉 */}
                    <div className="p-8 md:p-10 border-b border-[#E8E5EC] bg-[#FCFCFB]">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Sparkles size={22} className="text-[#5A2A83]" />
                            发起校园互助事务
                        </h2>
                        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                            请依照工程规范填写如下数据，发布的任务将进入公共任务大厅，供全校通过实名身份验证的同学浏览和认领。
                        </p>
                    </div>

                    {/* 核心表单体 */}
                    <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8 text-sm">

                        {/* 1. 任务标题 */}
                        <div className="space-y-2">
                            <label className="block font-bold text-[#1F1F1F]">
                                互助任务简短标题 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                required
                                value={taskForm.title}
                                onChange={handleInputChange}
                                placeholder="例如：仙林校区代取实验模型零件 / 帮打印编译原理Lab报告"
                                className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition"
                            />
                        </div>

                        {/* 2. 分类与加急设置（单行并排） */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F]">任务所属类目</label>
                                <select
                                    name="category"
                                    value={taskForm.category}
                                    onChange={handleInputChange}
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition cursor-pointer"
                                >
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F]">调度时效级别</label>
                                <div
                                    onClick={toggleUrgent}
                                    className={`w-full border px-4 py-3 text-sm flex items-center justify-between cursor-pointer transition ${
                                        taskForm.isUrgent === 1
                                            ? "border-red-200 bg-red-50 text-red-700 font-bold"
                                            : "border-[#E8E5EC] bg-[#FBFAFC] text-gray-500"
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <Flame size={16} className={taskForm.isUrgent === 1 ? "text-red-600" : "text-gray-400"} />
                                        标记为高优先级加急任务
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={taskForm.isUrgent === 1}
                                        onChange={() => {}} // 阻止受控警告，由父级 div 的 onClick 统一驱动
                                        className="accent-red-600 cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 3. 任务核心叙述 */}
                        <div className="space-y-2">
                            <label className="block font-bold text-[#1F1F1F]">
                                详细状况描述说明 <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                required
                                rows="4"
                                value={taskForm.description}
                                onChange={handleInputChange}
                                placeholder="请清晰阐述你需要同学协助的具体背景和步骤。信息越清晰，被接过速度越快..."
                                className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#5A2A83] resize-none transition"
                            />
                        </div>

                        {/* 4. 关键交付要素：指定地点与互助金（双列） */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                    <MapPin size={15} className="text-[#5A2A83]" />
                                    指定交接/完成地 <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    required
                                    value={taskForm.location}
                                    onChange={handleInputChange}
                                    placeholder="例如：计算机系馆A区302 / 陶园南苑门口"
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                    <DollarSign size={15} className="text-[#5A2A83]" />
                                    互助酬劳 (元) <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-gray-400 font-bold">￥</span>
                                    <input
                                        type="number"
                                        name="price"
                                        required
                                        min="1"
                                        value={taskForm.price}
                                        onChange={handleInputChange}
                                        placeholder="15"
                                        className="w-full border border-[#E8E5EC] bg-[#FBFAFC] pl-8 pr-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] font-mono transition"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 5. 时效区间限制 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                    <Clock size={15} className="text-gray-400" />
                                    期望开始时间 (可选)
                                </label>
                                <input
                                    type="datetime-local"
                                    name="startTime"
                                    value={taskForm.startTime}
                                    onChange={handleInputChange}
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] font-mono transition"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                    <Clock size={15} className="text-red-500" />
                                    最终截止期限
                                </label>
                                <input
                                    type="datetime-local"
                                    name="endTime"
                                    value={taskForm.endTime}
                                    onChange={handleInputChange}
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] font-mono transition"
                                />
                            </div>
                        </div>

                        {/* 6. 联系信息（必填） */}
                        <div className="space-y-2">
                            <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                <Mail size={15} className="text-[#5A2A83]" />
                                联系方式 (微信/电话) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="contactInfo"
                                required
                                value={taskForm.contactInfo}
                                onChange={handleInputChange}
                                placeholder="例如：微信号 nju_helper_2024 / 手机号 138****1234"
                                className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition"
                            />
                            <p className="text-xs text-gray-400">此信息将在任务详情中对已接单的同学可见，方便双方沟通</p>
                        </div>

                        {/* 7. 进阶要求：具体细则补充（映射后端 requirementDetail） */}
                        <div className="space-y-2">
                            <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                <Tag size={15} className="text-gray-400" />
                                具体要求细则细化说明 (选填)
                            </label>
                            <input
                                type="text"
                                name="requirementDetail"
                                value={taskForm.requirementDetail}
                                onChange={handleInputChange}
                                placeholder="例如：'要求携带防震气泡膜'、'报告需双面打印，左上角订书钉装订'"
                                className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition"
                            />
                        </div>
                        
                        {/* 8. 任务图片上传（支持多张） */}
                        <div className="space-y-4">
                            <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                <ImageIcon size={15} className="text-gray-400" />
                                任务附加参考图片 (选填，最多9张)
                            </label>
                            
                            {/* 已上传图片预览网格 */}
                            {taskForm.images.length > 0 && (
                                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                    {taskForm.images.map((url, index) => (
                                        <div key={index} className="relative group aspect-square border border-[#E8E5EC] overflow-hidden bg-gray-50">
                                            <img
                                                src={url}
                                                alt={`任务图片 ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-red-600"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {/* 上传按钮区域 */}
                            <div className="flex items-start gap-4">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current.click()}
                                    disabled={uploadingImages || taskForm.images.length >= 9}
                                    className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-[#E8E5EC] bg-[#FBFAFC] hover:border-[#5A2A83] hover:bg-[#F3EDF8] disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {uploadingImages ? (
                                        <>
                                            <Loader2 className="animate-spin" size={18} />
                                            <span className="text-sm">正在上传...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={18} className="text-[#5A2A83]" />
                                            <span className="text-sm font-medium">选择图片</span>
                                        </>
                                    )}
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageSelect}
                                    className="hidden"
                                />
                                <div className="flex-1 pt-2">
                                    <p className="text-xs text-gray-400">
                                        支持 JPG、PNG、GIF 格式，单张不超过 5MB，最多 9 张
                                    </p>
                                    {taskForm.images.length > 0 && (
                                        <p className="text-xs text-[#5A2A83] mt-1">
                                            已上传 {taskForm.images.length} / 9 张
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 提交动作区块 */}
                        <div className="pt-6 border-t border-[#E8E5EC] flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-50 p-3 border border-[#E8E5EC] max-w-xl">
                                <HelpCircle size={14} className="shrink-0 text-gray-500" />
                                <span>发布提示：依据平台契约，接单人在点击接单前将首先查阅上述所有公开信息；一旦确认发布，将自动从您的学生账户中关联报酬凭证。</span>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="px-8 py-4 bg-[#5A2A83] text-white font-bold tracking-widest hover:bg-[#4A256D] disabled:opacity-50 transition min-w-[180px] text-center flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={16} />
                                        正在加密广播...
                                    </>
                                ) : (
                                    "确认广播发布"
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </main>
        </div>
    );
}