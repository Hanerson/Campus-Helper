import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * 私有路由组件
 * 如果本地没有 token，则跳转到登录页
 */

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('nju_auth_token');

    if (!token) {
        // replace 属性防止用户点击“返回”按钮回到被拦截的页面
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;