import { createContext, useContext } from 'react';

/**
 * Toast 上下文与读取 hook。
 * 与 `Toast.jsx` 分开，保证该文件只导出组件，Fast Refresh 才能正常热替换。
 */
export const ToastContext = createContext(null);

export const useToast = () => useContext(ToastContext);
