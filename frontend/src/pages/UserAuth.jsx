import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useToast } from '../components/ui/useToast';

const INPUT_CLASS =
    'w-full px-4 py-3 bg-white border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand transition';

// 从 JWT 载荷中读取角色；解析失败时一律按普通用户处理。
const decodeRole = (token) => {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        return payload.role || 'user';
    } catch {
        return 'user';
    }
};

export default function UserAuth() {
    const navigate = useNavigate();
    const toast = useToast();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        stuID: '',
        password: '',
        confirmPassword: '',
        email: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const validateForm = () => {
        if (!isLogin) {
            if (formData.password !== formData.confirmPassword) {
                setError('两次输入的密码不一致');
                return false;
            }
            if (formData.password.length < 6) {
                setError('密码长度至少为 6 位');
                return false;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                setError('邮箱格式不正确');
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            if (isLogin) {
                const result = await authAPI.login({
                    stuID: formData.stuID,
                    password: formData.password
                });

                if (result.code === 200 && result.data?.loginInfo?.token) {
                    const token = result.data.loginInfo.token;
                    localStorage.setItem('nju_auth_token', token);
                    localStorage.setItem('current_stuId', formData.stuID);
                    localStorage.setItem('nju_role', decodeRole(token));
                    navigate('/dashboard');
                } else {
                    setError(result.msg || '登录失败');
                }
            } else {
                const result = await authAPI.register({
                    stuID: formData.stuID,
                    password: formData.password,
                    email: formData.email
                });

                if (result.code === 200) {
                    toast.success('注册成功，请登录');
                    setIsLogin(true);
                    setFormData({ ...formData, password: '', confirmPassword: '' });
                } else {
                    setError(result.msg || '注册失败');
                }
            }
        } catch (err) {
            setError(err.message || '网络异常或服务器未启动');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-screen h-screen flex items-center justify-center bg-canvas overflow-hidden">
            <div className="w-full h-full flex bg-white">
                {/* 品牌区 */}
                <div className="hidden md:flex md:w-1/2 h-full bg-brand p-16 flex-col justify-between relative">
                    <div className="z-10 flex items-center gap-4">
                        <div className="w-9 h-9 bg-white text-brand flex items-center justify-center font-bold">NJU</div>
                        <div className="text-white text-sm tracking-[0.2em] font-light border-l border-white/20 pl-4">
                            诚朴雄伟 · 励学敦行
                        </div>
                    </div>

                    <div className="z-10">
                        <h1 className="text-white text-5xl font-bold leading-tight">
                            校园任务
                            <br />
                            互助平台
                        </h1>
                        <p className="text-white/60 mt-6 text-sm max-w-xs font-light">
                            Software Institute of Nanjing University
                        </p>
                    </div>

                    <div className="z-10 border-t border-white/15 pt-6 text-white/80 text-sm tracking-wide">
                        校园互助 · 实名认证
                    </div>
                </div>

                {/* 表单区 */}
                <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
                    <div className="w-full max-w-sm">
                        <div className="flex gap-8 mb-8">
                            {['登录', '注册'].map((tab, idx) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => {
                                        setIsLogin(idx === 0);
                                        setError('');
                                    }}
                                    className={`pb-2 text-lg font-bold transition-all relative ${
                                        ((idx === 0) === isLogin) ? 'text-ink' : 'text-gray-300'
                                    }`}
                                >
                                    {tab}
                                    {(idx === 0) === isLogin && (
                                        <div className="absolute bottom-0 left-0 w-full h-1 bg-brand" />
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="min-h-[56px] mb-2">
                            {error && (
                                <div
                                    aria-live="polite"
                                    className="bg-red-50 text-red-600 text-xs p-3 border-l-2 border-red-500"
                                >
                                    {error}
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="stuID" className="block text-xs font-bold text-muted mb-1.5">学号</label>
                                <input
                                    id="stuID"
                                    name="stuID"
                                    required
                                    value={formData.stuID}
                                    onChange={handleInputChange}
                                    placeholder="请输入学号"
                                    className={INPUT_CLASS}
                                />
                            </div>

                            {!isLogin && (
                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-muted mb-1.5">邮箱</label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="请输入邮箱"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="password" className="block text-xs font-bold text-muted mb-1.5">密码</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="请输入密码"
                                    className={INPUT_CLASS}
                                />
                            </div>

                            {!isLogin && (
                                <div>
                                    <label htmlFor="confirmPassword" className="block text-xs font-bold text-muted mb-1.5">确认密码</label>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        required
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        placeholder="请再次输入密码"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-brand text-white py-4 font-bold tracking-widest text-sm hover:bg-brand-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? '处理中…' : (isLogin ? '登录' : '注册')}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
