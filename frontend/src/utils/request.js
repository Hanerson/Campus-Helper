import axios from 'axios';

const request = axios.create({
    baseURL: 'http://localhost:8080',
    timeout: 5000
});

// 请求拦截器：让所有出站请求自动穿上 "JWT 外衣"
request.interceptors.request.use(config => {
    const token = localStorage.getItem('nju_auth_token');
    if (token) {
        // 采用标准的 Bearer Token 方案传递
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// 响应拦截器：捕捉后端因 JWT 过期抛出的 401 错误
request.interceptors.response.use(response => {
    return response.data;
}, error => {
    if (error.response && error.response.status === 401) {
        // Token 失效，清理门户并踢回登录页
        localStorage.removeItem('nju_auth_token');
        window.location.href = '/login';
    }
    return Promise.reject(error);
});

export default request;