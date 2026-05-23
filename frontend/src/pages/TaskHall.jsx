import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowLeft, Clock, MapPin, DollarSign } from 'lucide-react';
import { taskAPI } from '../services/api';

export default function TaskHall() {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, urgent, normal

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const result = await taskAPI.getTaskList({ filter });
            if (result.code === 200) {
                setTasks(result.data || []);
            }
        } catch (err) {
            console.error('获取任务列表失败', err);
        } finally {
            setLoading(false);
        }
    };

    // 模拟数据（后端未实现）
    const mockTasks = [
        {
            id: 1,
            title: '仙林校区代取实验模型零件',
            location: '计算机系馆',
            price: 30,
            urgent: true,
            publisher: 'Student_A',
            time: '10分钟前',
            description: '需要到计算机系馆一楼实验室取一个3D打印的实验模型零件'
        },
        {
            id: 2,
            title: '鼓楼校区帮忙打印课程论文',
            location: '教学楼 A 区',
            price: 18,
            urgent: true,
            publisher: 'Student_B',
            time: '30分钟前',
            description: '需要打印一份50页的课程论文，双面打印'
        },
        {
            id: 3,
            title: '寻找羽毛球双打队友',
            location: '体育馆',
            price: 0,
            urgent: false,
            publisher: 'Student_C',
            time: '1小时前',
            description: '本周六下午想找一位羽毛球双打队友，水平中等即可'
        },
        {
            id: 4,
            title: '帮忙代拿快递',
            location: '南苑宿舍',
            price: 12,
            urgent: false,
            publisher: 'Student_D',
            time: '2小时前',
            description: '有一个大件快递在南苑快递点，需要帮忙拿到宿舍楼下'
        }
    ];

    const displayTasks = tasks.length > 0 ? tasks : mockTasks;

    return (
        <div className="min-h-screen bg-[#F7F7F5]">
            {/* 顶部导航 */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex items-center gap-2 text-gray-600 hover:text-[#5A2A83] transition"
                        >
                            <ArrowLeft size={20} />
                            <span>返回主页</span>
                        </button>
                        <h1 className="text-2xl font-bold text-[#1F1F1F]">任务大厅</h1>
                        <div className="w-20"></div>
                    </div>
                </div>
            </div>

            {/* 搜索和筛选 */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="搜索任务..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#5A2A83]"
                            />
                        </div>
                        <div className="flex gap-2">
                            {['all', 'urgent', 'normal'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-2 rounded-lg font-medium transition ${
                                        filter === f
                                            ? 'bg-[#5A2A83] text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    {f === 'all' ? '全部' : f === 'urgent' ? '加急' : '普通'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* 任务列表 */}
            <div className="max-w-7xl mx-auto px-6 pb-12">
                {loading ? (
                    <div className="text-center py-20 text-gray-500">加载中...</div>
                ) : displayTasks.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-gray-400 text-lg">暂无任务</div>
                        <div className="text-gray-400 text-sm mt-2">请稍后再试或发布新任务</div>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {displayTasks.map((task) => (
                            <div
                                key={task.id}
                                className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-[#5A2A83] transition cursor-pointer"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            {task.urgent && (
                                                <span className="px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded">
                                                    加急
                                                </span>
                                            )}
                                            <h3 className="text-lg font-semibold text-[#1F1F1F]">{task.title}</h3>
                                        </div>
                                        <p className="text-gray-600 text-sm mb-3">{task.description}</p>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <div className="flex items-center gap-1">
                                                <MapPin size={14} />
                                                <span>{task.location}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock size={14} />
                                                <span>{task.time}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span>发布者：{task.publisher}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right ml-4">
                                        <div className="text-2xl font-bold text-[#5A2A83]">
                                            {task.price === 0 ? '免费' : `￥${task.price}`}
                                        </div>
                                        <button className="mt-2 px-4 py-2 bg-[#5A2A83] text-white text-sm font-medium rounded hover:bg-[#4A256D] transition">
                                            查看详情
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 提示：后端接口占位 */}
                <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="text-yellow-800 text-sm">
                        <strong>提示：</strong>任务列表功能后端接口尚未实现，当前显示的是模拟数据。
                        待后端实现后可展示真实任务数据。
                    </div>
                </div>
            </div>
        </div>
    );
}