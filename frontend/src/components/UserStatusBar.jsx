import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';

/**
 * 全局用户信息栏组件 - 显示在页面顶部右侧
 */
export default function UserStatusBar() {
    const navigate = useNavigate();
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
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/50">
                <img
                    src={userInfo.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${localStorage.getItem('current_stuId')}`}
                    alt="头像"
                    className="w-full h-full object-cover"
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
