import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserAuth() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '', email: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // 密码一致性校验
        if (!isLogin && formData.password !== formData.confirmPassword) {
            setError('两次输入的密码不一致');
            return;
        }

        setLoading(true);
        const endpoint = isLogin ? 'login' : 'register';

        // ========== 完整包裹 try/catch，修复所有问题 ==========
        try {
            const response = await fetch(`http://localhost:8080/user/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(isLogin
                    ? { username: formData.username, password: formData.password }
                    : { username: formData.username, password: formData.password, email: formData.email }
                ),
            });

            const result = await response.json();

            // HTTP 请求成功
            if (response.ok) {
                // 业务状态码成功
                if (result.code === 0 || result.code === 200) {
                    const token = result.data;

                    if (token && token !== "undefined") {
                        localStorage.setItem('nju_auth_token', token);
                        navigate('/dashboard');
                    } else {
                        setError('认证失败：无效的凭证');
                    }
                } else {
                    // 修复：data.message → result.message
                    setError(result.message || (isLogin ? '登录失败，请检查账号密码' : '注册失败'));
                }
            } else {
                // HTTP 状态码异常
                setError(`服务器错误 ${response.status}，请稍后重试`);
            }

        } catch (err) {
            // 捕获网络错误、服务器未启动、跨域、JSON解析失败等
            console.error("请求异常：", err);
            setError('网络异常或服务器连接失败，请检查后端是否启动');
        } finally {
            // 无论成功失败，都关闭 loading
            setLoading(false);
        }
    };

    return (
        <div className="w-screen h-screen flex items-center justify-center bg-gray-50 overflow-hidden">
            <div className="w-full h-full flex bg-white">
                {/* 左侧视觉区 */}
                <div className="hidden md:flex md:w-1/2 h-full bg-[#660874] p-16 flex-col justify-between relative">
                    <div className="z-10 flex items-center space-x-4">
                        <div className="w-9 h-9 bg-white text-[#660874] flex items-center justify-center font-bold">NJU</div>
                        <div className="text-white text-sm tracking-[0.2em] font-light border-l border-white/20 pl-4">诚朴雄伟 · 励学敦行</div>
                    </div>
                    <div className="z-10">
                        <h1 className="text-white text-5xl font-bold leading-tight">校园任务<br/>互助平台</h1>
                        <p className="text-white/60 mt-6 text-sm max-w-xs font-light">Software Institute of Nanjing University</p>
                    </div>
                    <div className="z-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8">
                        <div className="text-white"><div className="text-2xl font-mono">12,480+</div><div className="text-[10px] opacity-50">COMPLETED TASKS</div></div>
                        <div className="text-white"><div className="text-2xl font-mono">99.2%</div><div className="text-[10px] opacity-50">SUCCESS RATE</div></div>
                    </div>
                </div>

                {/* 右侧表单区 */}
                <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
                    <div className="w-full max-w-sm h-[480px] flex flex-col justify-between">
                        <div>
                            <div className="flex space-x-8 mb-10">
                                {['登录', '注册'].map((tab, idx) => (
                                    <button
                                        key={tab}
                                        onClick={() => setIsLogin(idx === 0)}
                                        className={`pb-2 text-lg font-bold transition-all relative ${((idx === 0) === isLogin) ? 'text-gray-900' : 'text-gray-300'}`}
                                    >
                                        {tab}
                                        {((idx === 0) === isLogin) && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#660874]" />}
                                    </button>
                                ))}
                            </div>

                            <div className="h-10 mb-4">{error && <div className="bg-red-50 text-red-600 text-xs p-3 border-l-2 border-red-500">{error}</div>}</div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <input name="username" required value={formData.username} onChange={handleInputChange} placeholder="学号 / 用户名" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />
                                {!isLogin && <input name="email" type="email" required value={formData.email} onChange={handleInputChange} placeholder="校园邮箱" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />}
                                <input name="password" type="password" required value={formData.password} onChange={handleInputChange} placeholder="密码" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />
                                {!isLogin && <input name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleInputChange} placeholder="确认密码" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />}
                            </form>
                        </div>
                        <button onClick={handleSubmit} disabled={loading} className="w-full bg-[#660874] text-white py-4 font-bold tracking-widest text-sm hover:bg-[#52045e] transition-all disabled:opacity-50">
                            {loading ? 'PROCESSING...' : (isLogin ? 'SIGN IN' : 'REGISTER')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}