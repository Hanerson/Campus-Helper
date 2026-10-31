export const formatDateTime = (v) => v ? new Date(v).toLocaleString('zh-CN', { hour12: false }) : '未设置';
export const formatDate = (v) => v ? new Date(v).toLocaleDateString('zh-CN') : '未设置';
export const formatPrice = (p) => {
  if (p === 0 || p === '0' || p === '免费') return '免费';
  const s = String(p);
  return s.startsWith('￥') ? s : `￥${s}`;
};
export const STATUS_LABELS = { 0: '待接单', 1: '进行中', 2: '待确认', 3: '待评价', 4: '已完成', 5: '已撤销' };
