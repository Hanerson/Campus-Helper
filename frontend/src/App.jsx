import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import UserAuth from './pages/UserAuth';
import Dashboard from './pages/Dashboard.jsx';
import TaskList from './pages/TaskList.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import Profile from './pages/Profile.jsx';
import TaskPublisher from './pages/TaskPublisher.jsx';
import MonthlyRank from './pages/MonthlyRank.jsx';
import Admin from './pages/Admin.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import TodoList from './components/TodoList';
import { ToastProvider } from './components/ui/Toast';

// 路由配置
const RootRouter = () => {
    return (
        <Routes>
            <Route path="/login" element={<UserAuth />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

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
                path="/monthly-rank"
                element={
                    <ProtectedRoute>
                        <MonthlyRank />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin"
                element={
                    <ProtectedRoute>
                        <AdminRoute>
                            <Admin />
                        </AdminRoute>
                    </ProtectedRoute>
                }
            />

            <Route path="*" element={<div className="flex items-center justify-center h-screen">404 - 页面不存在</div>} />
        </Routes>
    );
};

export default function App() {
    return (
        <ToastProvider>
            <BrowserRouter>
                <div className="min-h-screen bg-canvas">
                    <RootRouter />
                    <TodoList />
                </div>
            </BrowserRouter>
        </ToastProvider>
    );
}
