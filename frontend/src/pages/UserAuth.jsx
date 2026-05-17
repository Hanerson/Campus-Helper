import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserAuth() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    // 👇 把 username 直接改成 stuID
    const [formData, setFormData] = useState({ stuID: '', password: '', confirmPassword: '', email: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!isLogin && formData.password !== formData.confirmPassword) {
            setError('两次输入的密码不一致');
            return;
        }

        setLoading(true);
        const endpoint = isLogin ? 'login' : 'register';

        try {
            // 👇 字段完全对应后端：stuID + password + email
            const requestBody = isLogin
                ? {
                    stuID: formData.stuID,
                    password: formData.password
                }
                : {
                    stuID: formData.stuID,
                    password: formData.password,
                    email: formData.email
                };

            const response = await fetch(`http://localhost:8080/user/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });

            const result = await response.json();

            if (response.ok) {
                if (result.code === 200) {
                    if (isLogin) {
                        const token = result.data?.token;
                        if (token) {
                            localStorage.setItem('nju_auth_token', token);
                            navigate('/dashboard');
                        } else {
                            setError('登录失败：未获取到令牌');
                        }
                    } else {
                        setError('');
                        setIsLogin(true);
                    }
                } else {
                    setError(result.msg || (isLogin ? '登录失败' : '注册失败'));
                }
            } else {
                setError(`服务器错误 ${response.status}`);
            }

        } catch (err) {
            console.error("请求异常：", err);
            setError('网络异常或服务器未启动');
        } finally {
            setLoading(false);
        }
    };

    // ===================== 样式完全没动 =====================
    return (
        <div className="w-screen h-screen flex items-center justify-center bg-gray-50 overflow-hidden">
            <div className="w-full h-full flex bg-white">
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
                                {/* 👇 name 改成 stuID */}
                                <input name="stuID" required value={formData.stuID} onChange={handleInputChange} placeholder="学号" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />
                                {!isLogin && <input name="email" type="email" required value={formData.email} onChange={handleInputChange} placeholder="邮箱" className="w-full p-3 bg-gray-50 border border-gray-100 focus:outline-none focus:border-[#660874] text-sm" />}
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