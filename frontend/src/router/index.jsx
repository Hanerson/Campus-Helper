import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import UserAuth from '../pages/UserAuth';
import Dashboard from '../pages/Dashboard';
import TaskHall from '../pages/TaskHall';
import Profile from '../pages/Profile';
import ProtectedRoute from '../components/ProtectedRoute';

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
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/taskhall"
                element={
                    <ProtectedRoute>
                        <TaskHall />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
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