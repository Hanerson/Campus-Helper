import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import UserAuth from '../pages/UserAuth';
import ProtectedRoute from '../components/ProtectedRoute';

// 假设你已经创建了以下占位页面
const TaskBoard = () => <div className="p-10 font-mono">欢迎来到任务大厅（建设中...）</div>;
const PublishTask = () => <div className="p-10 font-mono">发布任务页面（建设中...）</div>;

const AppRouter = () => {
    return (
        <Routes>
            {/* 公共路由：登录与注册 */}
            <Route path="/login" element={<UserAuth />} />

            {/* 受保护路由：必须登录后访问 */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <TaskBoard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/publish"
                element={
                    <ProtectedRoute>
                        <PublishTask />
                    </ProtectedRoute>
                }
            />

            {/* 自动重定向：访问根路径时，根据是否有 token 决定去哪 */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 页面处理 */}
            <Route path="*" element={<div className="flex items-center justify-center h-screen">404 - 页面不存在</div>} />
        </Routes>
    );
};

export default AppRouter;