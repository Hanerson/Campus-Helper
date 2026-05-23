import axios from 'axios';

const request = axios.create({
    baseURL: 'http://localhost:8080',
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
    
    // 后端返回的统一格式: { code, msg, data }
    if (res.code === 200) {
        return res;
    } else {
        // 业务错误
        alert(res.msg || '请求失败');
        return Promise.reject(new Error(res.msg || '请求失败'));
    }
}, error => {
    // HTTP 错误
    if (error.response) {
        switch (error.response.status) {
            case 401:
                alert('未授权，请重新登录');
                localStorage.removeItem('nju_auth_token');
                localStorage.removeItem('current_stuId');
                window.location.href = '/login';
                break;
            case 403:
                alert('拒绝访问');
                break;
            case 404:
                alert('请求的资源不存在');
                break;
            case 500:
                alert('服务器内部错误');
                break;
            default:
                alert(error.response.data?.msg || '网络异常');
        }
    } else {
        alert('网络连接失败，请检查网络');
    }
    return Promise.reject(error);
});

export default request;