const MEDIA_ORIGIN = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

/**
 * 把后端返回的媒体地址转换成浏览器可直接加载的地址。
 *
 * 上传的图片是根相对路径（/media/tasks/...），但前端开发服务器不代理 /media，
 * 且 axios 的 baseURL 只作用于接口请求，所以需要补上后端地址。
 * 本地 public 目录下的 /images/... 保持不变。
 */
export function resolveMediaUrl(url) {
  if (!url) return '';
  const value = String(url);
  return value.startsWith('/media/') ? `${MEDIA_ORIGIN}${value}` : value;
}

export default resolveMediaUrl;
