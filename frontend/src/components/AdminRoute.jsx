import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';

/**
 * 管理后台的路由守卫。
 * 仅根据本地保存的角色做前端展示控制，真正的权限校验由后端完成。
 */
export default function AdminRoute({ children }) {
  const role = localStorage.getItem('nju_role');

  if (role !== 'admin') {
    return (
      <div className="min-h-screen bg-canvas text-ink font-sans flex items-center justify-center px-6">
        <div className="w-full max-w-md border border-line bg-white p-10 text-center space-y-4">
          <ShieldOff size={40} className="mx-auto text-brand" />
          <h1 className="text-2xl font-black">没有访问权限</h1>
          <p className="text-sm text-muted leading-relaxed">
            这个页面只为管理员开放。如果你需要使用管理功能，请联系平台管理员开通权限。
          </p>
          <Link
            to="/dashboard"
            className="inline-block px-5 py-2.5 bg-brand text-white text-sm font-bold hover:bg-brand-hover transition"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
