import React, { useState, useRef, useEffect } from "react";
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
    Upload,
    Compass
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { taskPublisherAPI, taskAPI } from "../services/api";

export default function TaskPublisher() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [submitting, setSubmitting] = useState(false);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);
    const isEditMode = !!id;

    // 静态南京大学校园全景大图
    const njuStaticBanner = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000";

    const [taskForm, setTaskForm] = useState({
        title: "",
        description: "",
        location: "",
        price: "",
        category: "代取快递",
        isUrgent: 0,
        contactInfo: "",
        requirementDetail: "",
        startTime: "",
        endTime: "",
        images: []
    });

    const categories = ["代取快递", "打印资料", "寻找队友", "学术讨论", "其他事务"];

    useEffect(() => {
        if (isEditMode) {
            const fetchTaskData = async () => {
                setLoading(true);
                try {
                    const result = await taskAPI.getTaskDetail(id);
                    if (result.code === 200 && result.data) {
                        const task = result.data;
                        let imagesArray = [];
                        if (task.images) {
                            try {
                                imagesArray = JSON.parse(task.images);
                            } catch (e) {
                                console.error('解析图片JSON失败', e);
                            }
                        }

                        setTaskForm({
                            title: task.title || "",
                            description: task.description || "",
                            location: task.location || "",
                            price: task.price ? task.price.replace('￥', '') : "",
                            category: task.category || "代取快递",
                            isUrgent: task.isUrgent || 0,
                            contactInfo: task.contactInfo || "",
                            requirementDetail: task.requirementDetail || "",
                            startTime: task.startTime ? task.startTime.replace(' ', 'T').substring(0, 16) : "",
                            endTime: task.endTime ? task.endTime.replace(' ', 'T').substring(0, 16) : "",
                            images: imagesArray
                        });
                    }
                } catch (err) {
                    console.error('获取任务详情失败', err);
                    alert('获取任务信息失败');
                    navigate('/profile');
                } finally {
                    setLoading(false);
                }
            };
            fetchTaskData();
        }
    }, [id, isEditMode, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setTaskForm(prev => ({ ...prev, [name]: value }));
    };

    const toggleUrgent = () => {
        setTaskForm(prev => ({ ...prev, isUrgent: prev.isUrgent === 1 ? 0 : 1 }));
    };

    const handleImageSelect = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        if (taskForm.images.length + files.length > 9) {
            alert('最多只能上传9张图片');
            return;
        }

        setUploadingImages(true);
        try {
            const result = await taskPublisherAPI.uploadTaskImages(files);
            if (result.code === 200 && result.data) {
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
            e.target.value = '';
        }
    };

    const removeImage = (index) => {
        setTaskForm(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!taskForm.title.trim()) return alert("请填写互助任务标题");
        if (!taskForm.description.trim()) return alert("请简要描述任务内容");
        if (!taskForm.location.trim()) return alert("请指定明确的交付/接头地点");
        if (!taskForm.price.trim()) return alert("请设定互助报酬数额");
        if (!taskForm.contactInfo.trim()) return alert("请填写联系方式，方便接单同学与你联系");

        setSubmitting(true);
        try {
            const payload = {
                ...taskForm,
                price: taskForm.price.startsWith("￥") ? taskForm.price : `￥${taskForm.price}`,
                startTime: taskForm.startTime ? taskForm.startTime.replace("T", " ") + ":00" : null,
                endTime: taskForm.endTime ? taskForm.endTime.replace("T", " ") + ":00" : null,
                images: taskForm.images.length > 0 ? JSON.stringify(taskForm.images) : null,
            };

            let result;
            if (isEditMode) {
                result = await taskPublisherAPI.updateTask(id, payload);
            } else {
                result = await taskPublisherAPI.publishTask(payload);
            }

            if (result.code === 200) {
                alert(isEditMode ? "任务更新成功！" : "互助凭证发布成功！正在并入校园任务大厅流...");
                navigate(isEditMode ? "/profile" : "/taskhall");
            } else {
                alert(result.msg || (isEditMode ? "更新失败" : "发布失败") + "，请检查网络或登录状态");
            }
        } catch (err) {
            console.error(isEditMode ? "更新任务异常:" : "发布任务异常:", err);
            alert("服务器联通失败，请稍后重试");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#1F1F1F] font-sans pb-20 overflow-x-hidden">

            {/* --- SECTION 1: 沉浸式校园宣传海报看板流 --- */}
            <section className="relative h-[32vh] min-h-[280px] bg-gray-900 overflow-hidden">
                <img
                    src={njuStaticBanner}
                    alt="南京大学校园底图"
                    className="absolute inset-0 w-full h-full object-cover scale-105 filter saturate-[0.85] contrast-[1.05]"
                />
                {/* 南大官方紫渐变遮罩层 */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-[#3A145E]/50 to-black/30" />
                {/* 绝对网格几何线装饰 */}
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />

                {/* 操作导航区 */}
                <div className="absolute top-0 left-0 w-full z-20 h-20 px-6 md:px-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate(isEditMode ? '/profile' : -1)}
                        className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white border border-white/10 font-bold text-xs tracking-wider transition"
                    >
                        <ArrowLeft size={14} />
                        {isEditMode ? '返回个人中心' : '放弃并返回'}
                    </button>
                </div>

                {/* 海报文案核心区 */}
                <div className="relative z-10 h-full flex items-end px-6 md:px-16 pb-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#5A2A83] text-white text-[10px] tracking-widest uppercase font-bold">
                                <Compass size={12} />
                                互助大厅凭证中心
                            </div>
                            <h1 className="text-white text-3xl md:text-4xl font-black tracking-wide">
                                {isEditMode ? '编辑校园互助凭证' : '建立公共互助契约'}
                            </h1>
                            <p className="text-white/70 text-xs max-w-2xl leading-relaxed font-sans">
                                诚朴雄伟 · 励学敦行。请真实、规范地填写以下各项数据。确认广播后，信息将通过学校统一身份认证网络即时同步至公共互助看板。
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: 核心表单区域（扩展最大宽度至 7xl 实现宽幅平铺） --- */}
            <main className="px-6 md:px-16 -mt-6 relative z-30 max-w-7xl mx-auto">
                {loading ? (
                    <div className="border border-[#E8E5EC] bg-white p-24 text-center shadow-sm">
                        <Loader2 className="animate-spin text-[#5A2A83] mx-auto mb-4" size={32} />
                        <div className="text-sm font-bold text-gray-500">正在调取公共数据库中的任务快照...</div>
                    </div>
                ) : (
                    <div className="border border-[#E8E5EC] bg-white shadow-sm">

                        {/* 细化表单头部说明 */}
                        <div className="p-8 md:p-10 border-b border-[#E8E5EC] bg-[#FCFCFB] flex items-center justify-between flex-wrap gap-4">
                            <div className="space-y-1">
                                <h2 className="text-base font-bold flex items-center gap-2 text-[#1F1F1F]">
                                    <Sparkles size={18} className="text-[#5A2A83]" />
                                    数据实体录入
                                </h2>
                                <p className="text-[11px] text-gray-400">
                                    标有 <span className="text-red-500">*</span> 的项目必须通过格式校验，以确保对接同学的正常沟通。
                                </p>
                            </div>
                            {isEditMode && (
                                <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-2.5 py-1 text-[11px] font-mono font-bold">
                                编辑模式 / 任务编号: {id}
                            </span>
                            )}
                        </div>

                        {/* 核心表单体 */}
                        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8 text-sm">

                            {/* 1. 任务标题（全宽平铺） */}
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

                            {/* 2. 分类与加急设置（横向双列平铺） */}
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
                                            onChange={() => {}}
                                            className="accent-red-600 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 3. 任务核心叙述（全宽大平铺） */}
                            <div className="space-y-2">
                                <label className="block font-bold text-[#1F1F1F]">
                                    详细状况描述说明 <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    name="description"
                                    required
                                    rows="5"
                                    value={taskForm.description}
                                    onChange={handleInputChange}
                                    placeholder="请清晰阐述你需要同学协助的具体背景和步骤。信息越清晰，认领完成速度越快..."
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#5A2A83] resize-none transition"
                                />
                            </div>

                            {/* 4. 关键交付要素：指定地点与互助金（双列横向延展） */}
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
                                        placeholder="例如：计算机系馆A区302 / 鼓楼校区物理楼大厅"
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

                            {/* 6. 联系信息（宽幅平铺） */}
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
                                    placeholder="例如：微信号 nju_helper / 手机号 13800001234"
                                    className="w-full border border-[#E8E5EC] bg-[#FBFAFC] px-4 py-3 text-sm focus:outline-none focus:border-[#5A2A83] transition"
                                />
                                <p className="text-[11px] text-gray-400">此信息将在任务详情中对已接单的同学可见，方便双方即时通讯</p>
                            </div>

                            {/* 7. 进阶要求细则 */}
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

                            {/* 8. 任务图片上传（多图横向大网格平铺） */}
                            <div className="space-y-4">
                                <label className="block font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                    <ImageIcon size={15} className="text-gray-400" />
                                    任务附加参考图片 (选填，最多9张)
                                </label>

                                {/* 展宽后的网格平铺，在大屏幕上拥有更好的横向排布 */}
                                {taskForm.images.length > 0 && (
                                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-4">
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

                                {/* 上传触发表单 */}
                                <div className="flex items-start gap-4">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current.click()}
                                        disabled={uploadingImages || taskForm.images.length >= 9}
                                        className="flex items-center gap-2 px-5 py-3 border border-dashed border-[#E8E5EC] bg-[#FBFAFC] hover:border-[#5A2A83] hover:bg-[#F3EDF8] disabled:opacity-50 disabled:cursor-not-allowed transition"
                                    >
                                        {uploadingImages ? (
                                            <>
                                                <Loader2 className="animate-spin text-[#5A2A83]" size={16} />
                                                <span className="text-xs">正在上传至云端...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Upload size={16} className="text-[#5A2A83]" />
                                                <span className="text-xs font-bold">追加图片凭证</span>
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
                                    <div className="flex-1 pt-1.5">
                                        <p className="text-[11px] text-gray-400 leading-relaxed">
                                            支持常用图片格式（JPG, PNG, GIF），单张体积不超过 5MB
                                        </p>
                                        {taskForm.images.length > 0 && (
                                            <p className="text-[11px] text-[#5A2A83] font-bold mt-1">
                                                当前已挂载凭证： {taskForm.images.length} / 9 张
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 提交动作区块 */}
                            <div className="pt-6 border-t border-[#E8E5EC] flex flex-col sm:flex-row items-center justify-between gap-6">
                                <div className="flex items-start gap-2 text-[11px] text-gray-400 bg-gray-50 p-4 border border-[#E8E5EC] flex-1">
                                    <HelpCircle size={14} className="shrink-0 text-gray-500 mt-0.5" />
                                    <span className="leading-relaxed">发布提示：依据平台契约，接单人在点击接单前将首先查阅上述所有公开信息；一旦确认发布，将自动从您的学生账户中关联报酬凭证。</span>
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full sm:w-auto px-10 py-4 bg-[#5A2A83] text-white font-bold tracking-widest hover:bg-[#4A256D] disabled:opacity-50 transition min-w-[220px] text-center flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="animate-spin" size={16} />
                                            {isEditMode ? '修改在途...' : '发布在途...'}
                                        </>
                                    ) : (
                                        isEditMode ? '确认更新任务凭证' : '确认向全校发布'
                                    )}
                                </button>
                            </div>

                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}