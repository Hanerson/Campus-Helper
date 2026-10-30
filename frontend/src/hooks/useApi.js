import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 拉取远端数据的小钩子。
 *
 * 用法：useApi(() => api.getX(id), [id])
 * 回调里用到的每个外部值都要列进 deps，否则参数变化时不会重新请求。
 *
 * @param {() => Promise<any>} fn 数据请求函数
 * @param {Array<any>} deps 请求函数依赖的外部值
 * @returns {{ data: any, loading: boolean, error: any, reload: () => void }}
 */
export default function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadToken, setReloadToken] = useState(0);

  // 保存最新一次渲染传入的闭包，避免请求函数读到旧的参数
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  // 把依赖序列化成字符串：effect 的依赖数组是字面量，长度不会变化
  const depsKey = JSON.stringify(deps);

  // reload 引用保持稳定，可安全传给子组件
  const reload = useCallback(() => setReloadToken((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (cancelled) return undefined;
        setState((s) => ({ ...s, loading: true, error: null }));
        return fnRef.current();
      })
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((e) => {
        if (!cancelled) setState({ data: null, loading: false, error: e });
      });
    return () => { cancelled = true; };
  }, [depsKey, reloadToken]);

  return { ...state, reload };
}
