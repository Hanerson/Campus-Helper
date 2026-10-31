import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import UserStatusBar from './UserStatusBar';

export default function AppHeader({ title, backTo = '/dashboard', showBack = true }) {
  const navigate = useNavigate();
  return (
    <header className="relative h-40 bg-ink overflow-hidden">
      <img src="/images/campus/nju-hero.jpg" alt=""
           className="absolute inset-0 w-full h-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
      <div className="relative z-10 h-full px-6 md:px-16 flex flex-col justify-between py-4">
        <div className="flex items-center justify-between">
          {showBack ? (
            <button onClick={() => navigate(backTo)}
              className="flex items-center gap-2 px-3 py-1.5 bg-black/30 hover:bg-black/50 text-white text-xs font-bold border border-white/15">
              <ArrowLeft size={14} /> 返回
            </button>
          ) : <span />}
          <UserStatusBar />
        </div>
        <h1 className="text-white text-2xl font-black tracking-wide">{title}</h1>
      </div>
    </header>
  );
}
