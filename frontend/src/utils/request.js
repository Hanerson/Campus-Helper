import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const request = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000
});

// 请求拦截器：让所有出站请求自动带上 JWT Token
request.interceptors.request.use(config => {
    const token = localStorage.getItem("nju_auth_token");
    if (token) {
        // 采用标准的 Bearer Token 方案传递
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
});

// 响应拦截器：统一处理后端响应格式
request.interceptors.response.use(response => {
    const res = response.data;
    if (res.code === 200) {
        return res;
    }
    const error = new Error(res.msg || '请求失败');
    error.code = res.code;
    return Promise.reject(error);
}, error => {
    if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.msg || {
            400: '提交的内容有误，请检查后重试',
            401: '登录已过期，请重新登录',
            403: '没有权限执行这个操作',
            404: '请求的内容不存在',
            409: '当前状态已变化，请刷新后重试',
            500: '服务器开小差了，请稍后重试'
        }[status] || '请求失败';

        if (status === 401) {
            localStorage.removeItem('nju_auth_token');
            localStorage.removeItem('current_stuId');
            localStorage.removeItem('nju_role');
            if (!window.location.pathname.startsWith('/login')) {
                window.location.href = '/login';
            }
        }

        error.status = status;
        error.message = message;
        return Promise.reject(error);
    }
    error.message = '网络连接失败，请检查网络';
    return Promise.reject(error);
});

export default request;
