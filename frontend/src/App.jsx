import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import UserAuth from './pages/UserAuth';
import Dashboard from './pages/Dashboard.jsx';
import TaskList from './pages/TaskList.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import Profile from './pages/Profile.jsx';
import TaskPublisher from './pages/TaskPublisher.jsx';
import MonthlyRank from './pages/MonthlyRank.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import TodoList from './components/TodoList';

// 路由配置
const RootRouter = () => {
    return (
        <Routes>
            {/* 公共路由：登录与注册 */}
            <Route path="/login" element={<UserAuth />} />

            {/* 自动重定向：访问根路径时，跳转到登录页 */}
            <Route path="/" element={<Navigate to="/login" replace />} />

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
                        <TaskList />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/taskhall/:id"
                element={
                    <ProtectedRoute>
                        <TaskDetail />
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

            <Route
                path="/taskpublisher"
                element={
                    <ProtectedRoute>
                        <TaskPublisher />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/taskpublisher/:id"
                element={
                    <ProtectedRoute>
                        <TaskPublisher />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/MonthlyRank"
                element={
                    <ProtectedRoute>
                        <MonthlyRank />
                    </ProtectedRoute>
                }
            />

            {/* 404 页面处理 */}
            <Route path="*" element={<div className="flex items-center justify-center h-screen">404 - 页面不存在</div>} />
        </Routes>
    );
};

// 2. App 只作为 Provider 容器，不包含任何逻辑
export default function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-white">
                <RootRouter />
                {/* 全局待办组件 - 固定在右下角 */}
                <TodoList />
            </div>
        </BrowserRouter>
    );
}
