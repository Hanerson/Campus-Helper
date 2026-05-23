import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import UserAuth from './pages/UserAuth';
import Dashboard from './pages/Dashboard.jsx';
import TaskHall from './pages/TaskHall.jsx'
import Profile from './pages/Profile.jsx'

// 1. 将路由逻辑抽离成一个子组件
const RootRouter = () => {
    return (
        <Routes>
            <Route path="/login" element={<UserAuth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/TaskHall" element={(<h1>a test</h1>)} />
            <Route path="Profile" element={<Profile/>}/>
        </Routes>
    );
};

// 2. App 只作为 Provider 容器，不包含任何逻辑
export default function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-white">
                <RootRouter />
            </div>
        </BrowserRouter>
    );
}