import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import UserStatusBar from './UserStatusBar';

/**
 * 通用页面头部组件
 * @param {string} title - 页面标题
 * @param {string} subtitle - 副标题（可选）
 * @param {boolean} showBack - 是否显示返回按钮
 * @param {string} backTo - 返回路径，默认为 /dashboard
 * @param {string} backgroundImage - 背景图片URL（可选）
 */
export default function PageHeader({ 
    title, 
    subtitle, 
    showBack = true, 
    backTo = '/dashboard',
    backgroundImage 
}) {
    const navigate = useNavigate();

    return (
        <div className="absolute top-0 left-0 w-full z-50">
            <div className="h-20 px-6 md:px-16 flex items-center justify-between">
                {/* Logo 和标题 */}
                <div className="flex items-center gap-4">
                    {showBack && (
                        <button
                            onClick={() => navigate(backTo)}
                            className="flex items-center gap-2 px-4 py-2 bg-black/30 hover:bg-black/50 backdrop-blur-md text-white border border-white/10 font-bold text-xs tracking-wider transition"
                        >
                            <ArrowLeft size={14} />
                            返回主页
                        </button>
                    )}
                    
                    <div>
                        <div className="text-white font-bold text-lg">
                            CampusHelper
                        </div>
                        {subtitle && (
                            <div className="text-white/70 text-sm">
                                {subtitle}
                            </div>
                        )}
                    </div>
                </div>

                {/* 用户状态栏 */}
                <UserStatusBar />
            </div>
        </div>
    );
}
