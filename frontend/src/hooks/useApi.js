import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 拉取远端数据的小钩子。
 *
 * 用法：useApi(() => api.getX(id), [id])
 *
 * 约定：
 * - 首次渲染时请求一次；此后仅在 `JSON.stringify(deps)` 变化或调用 `reload()` 时重新请求。
 * - 首次渲染以及每次 deps 变化、`reload()` 之后，`loading` 都为 true，且 `data` 为 null，
 *   不会短暂显示上一次的旧数据。
 * - 请求失败时 `data` 置为 null，错误对象放在 `error` 里。
 * - deps 必须是可被 JSON 序列化的简单值（不要放 undefined、函数或 NaN，它们都会被序列化成 null）。
 *
 * @param {() => Promise<any>} fn 数据请求函数
 * @param {Array<any>} deps 请求函数依赖的外部值
 * @returns {{ data: any, loading: boolean, error: any, reload: () => void }}
 */
export default function useApi(fn, deps = []) {
  // 把依赖序列化成字符串：effect 的依赖数组是字面量，长度不会变化
  const depsKey = JSON.stringify(deps);

  const [reloadToken, setReloadToken] = useState(0);
  // depsKey 与 reloadToken 共同决定一次请求；state.key 记录产生当前 state 的那次请求
  const fetchKey = `${depsKey}::${reloadToken}`;
  const [state, setState] = useState({ data: null, loading: true, error: null, key: fetchKey });

  // 保存最新一次渲染传入的闭包，避免请求函数读到旧的参数
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  // reload 引用保持稳定，可安全传给子组件
  const reload = useCallback(() => setReloadToken((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    const runKey = `${depsKey}::${reloadToken}`;
    Promise.resolve()
      .then(() => {
        if (cancelled) return undefined;
        // 只保留 loading 标记，旧数据立即清空，避免渲染到过期数据
        setState({ data: null, loading: true, error: null, key: runKey });
        return fnRef.current();
      })
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null, key: runKey });
      })
      .catch((e) => {
        if (!cancelled) setState({ data: null, loading: false, error: e, key: runKey });
      });
    return () => { cancelled = true; };
  }, [depsKey, reloadToken]);

  // deps 变化的那一次渲染里 state 还属于旧的 fetchKey，这里直接当成加载中处理
  const stale = state.key !== fetchKey;
  return {
    data: stale ? null : state.data,
    loading: stale || state.loading,
    error: stale ? null : state.error,
    reload
  };
}
