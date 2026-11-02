import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';
import Avatar from './ui/Avatar';
import { useToast } from './ui/useToast';

/**
 * 全局用户信息栏 - 显示在页面顶部右侧
 */
export default function UserStatusBar() {
    const navigate = useNavigate();
    const toast = useToast();
    // 用 ref 保存最新的 toast，避免把不稳定的 context 值放进请求 effect 的依赖里。
    const toastRef = useRef(toast);
    useEffect(() => { toastRef.current = toast; });
    const [userInfo, setUserInfo] = useState({
        nickname: '',
        avatarUrl: '',
        email: ''
    });

    // 获取用户信息
    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const result = await profileAPI.getProfile();
                if (result.code === 200 && result.data) {
                    setUserInfo({
                        nickname: result.data.nickname || '用户',
                        avatarUrl: result.data.avatarUrl || '',
                        email: localStorage.getItem('current_stuId') + '@nju.edu.cn'
                    });
                }
            } catch (err) {
                console.error('获取用户信息失败', err);
                toastRef.current?.error('用户信息加载失败');
                // 失败时给出兜底昵称，避免顶部一直停在“加载中...”。
                setUserInfo((prev) => ({ ...prev, nickname: prev.nickname || '用户' }));
            }
        };

        fetchUserInfo();
    }, []);

    return (
        <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-3 py-1.5 hover:bg-white/20 transition cursor-pointer"
        >
            {/* 头像 */}
            <div className="shrink-0 border border-white/40">
                <Avatar
                    stuId={localStorage.getItem('current_stuId') || ''}
                    nickname={userInfo.nickname}
                    src={userInfo.avatarUrl}
                    size={32}
                />
            </div>

            {/* 昵称和邮箱 */}
            <div className="text-left leading-tight">
                <div className="text-white font-semibold text-xs">
                    {userInfo.nickname || '加载中...'}
                </div>
                <div className="text-white/60 text-[10px]">
                    {userInfo.email || ''}
                </div>
            </div>
        </button>
    );
}
