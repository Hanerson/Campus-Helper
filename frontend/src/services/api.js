import request from '../utils/request';

/**
 * 用户认证相关API
 */
export const authAPI = {
    // 登录
    login: (data) => {
        return request.post('/user/login', data);
    },
    
    // 注册
    register: (data) => {
        return request.post('/user/register', data);
    }
};

/**
 * 用户资料相关API
 */
export const profileAPI = {
    // 获取个人资料
    getProfile: () => {
        return request.get('/user/profile/me');
    },
    
    // 更新个人资料
    updateProfile: (data) => {
        return request.put('/user/profile/update', data);
    },
    
    // 上传头像
    uploadAvatar: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return request.post('/user/profile/upload-avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

/**
 * 任务相关API
 */
export const taskAPI = {
    // 获取任务列表（分页）
    getTaskList: (params = {}) => {
        const { pageNum = 1, pageSize = 10 } = params;
        return request.get('/task/accepter/list', {
            params: { pageNum, pageSize }
        });
    },
    
    // 获取任务详情
    getTaskDetail: (id) => {
        return request.get(`/task/accepter/${id}`);
    },
    
    // 接受任务（接单）
    acceptTask: (taskId) => {
        return request.post(`/task/accepter/accept-task/${taskId}`);
    },
    
    // 获取加急任务列表
    getUrgentTasks: (params = {}) => {
        const { pageNum = 1, pageSize = 10 } = params;
        return request.get('/task/accepter/urgent', {
            params: { pageNum, pageSize }
        });
    },
    
    // 根据分类获取任务
    getTasksByCategory: (category, params = {}) => {
        const { pageNum = 1, pageSize = 10 } = params;
        return request.get(`/task/accepter/category/${category}`, {
            params: { pageNum, pageSize }
        });
    },
    
    // 搜索任务
    searchTasks: (keyword, params = {}) => {
        const { pageNum = 1, pageSize = 10 } = params;
        return request.get('/task/accepter/search', {
            params: { keyword, pageNum, pageSize }
        });
    },
    
    // 发布任务
    publishTask: (data) => {
        return request.post('/task/publisher/publish', data);
    },
    
    // 获取我发布的任务
    getMyTasks: (params = {}) => {
        const { pageNum = 1, pageSize = 10 } = params;
        return request.get('/task/publisher/my-tasks', {
            params: { pageNum, pageSize }
        });
    },
    
    // 更新任务
    updateTask: (id, data) => {
        return request.put(`/task/publisher/update/${id}`, data);
    },
    
    // 删除任务
    deleteTask: (id) => {
        return request.delete(`/task/publisher/delete/${id}`);
    },

    // 接单人撤回任务
    withdrawTask: (taskId) => {
        return request.post(`/task/accepter/withdraw/${taskId}`);
    }
};

/**
 * 任务完成与结算相关API
 */
export const taskCompletionAPI = {
    // 获取登录提醒信息
    getLoginReminders: () => {
        return request.get('/task/completion/login-reminders');
    },
    
    // 发布人确认任务完成
    confirmTaskCompletion: (taskId) => {
        return request.post(`/task/completion/confirm/${taskId}`);
    },
    
    // 接单人标记任务为待确认
    markTaskAsPendingConfirm: (taskId) => {
        return request.post(`/task/completion/mark-completed/${taskId}`);
    },
    
    // 获取待办列表
    getTodoList: () => {
        return request.get('/task/completion/todo-list');
    }
};

/**
 * 任务评价相关API
 */
export const taskRatingAPI = {
    // 发布人评价接单人
    rateAccepter: (taskId, data) => {
        return request.post(`/task/rating/rate-accepter/${taskId}`, data);
    },
    
    // 接单人评价发布人
    ratePublisher: (taskId, data) => {
        return request.post(`/task/rating/rate-publisher/${taskId}`, data);
    }
};

/**
 * 通知相关API
 */
export const notificationAPI = {
    // 获取未读通知数量
    getUnreadCount: () => {
        return request.get('/api/notifications/unread-count');
    },
    
    // 获取通知列表
    getNotifications: () => {
        return request.get('/api/notifications');
    },
    
    // 标记通知为已读
    markAsRead: (id) => {
        return request.put(`/api/notifications/${id}/read`);
    },
    
    // 标记所有通知为已读
    markAllAsRead: () => {
        return request.put('/api/notifications/read-all');
    }
};

/**
 * 任务发布者专用API（别名，方便语义化调用）
 */
export const taskPublisherAPI = {
    // 发布任务
    publishTask: taskAPI.publishTask,
    
    // 获取我发布的任务
    getMyTasks: taskAPI.getMyTasks,
    
    // 删除任务
    deleteTask: taskAPI.deleteTask,
    
    // 更新任务
    updateTask: taskAPI.updateTask,
    
    // 批量上传任务图片
    uploadTaskImages: (files) => {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });
        return request.post('/task/publisher/upload-images', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

/**
 * 排行榜相关API
 */
export const leaderboardAPI = {
    // 获取排行榜数据
    getLeaderboard: (type = 'composite', limit = 50) => {
        return request.get('/leaderboard/list', { params: { type, limit } });
    },
    
    // 获取首页TOP3
    getTop3: () => {
        return request.get('/leaderboard/top3');
    }
};

/**
 * 统计数据相关API
 */
export const statsAPI = {
    // 获取平台统计摘要
    getStatsSummary: () => {
        return request.get('/stats/summary');
    }
};

/**
 * 管理员后台相关API
 */
export const adminAPI = {
    // 获取后台统计
    stats: () => {
        return request.get('/admin/stats');
    },

    // 获取后台任务列表
    tasks: (params) => {
        return request.get('/admin/tasks', { params });
    },

    // 强制下线任务
    offline: (id) => {
        return request.post(`/admin/tasks/${id}/offline`);
    }
};

/**
 * 消息相关API（后端未实现，占位）
 */
export const messageAPI = {
    // 获取消息列表
    getMessageList: () => {
        // TODO: 后端接口未实现
        console.warn('消息列表接口尚未实现');
        return Promise.resolve({ code: 200, data: [], msg: '接口占位' });
    },
    
    // 获取未读消息数量
    getUnreadCount: () => {
        // TODO: 后端接口未实现
        console.warn('未读消息数量接口尚未实现');
        return Promise.resolve({ code: 200, data: { count: 0 }, msg: '接口占位' });
    }
};
