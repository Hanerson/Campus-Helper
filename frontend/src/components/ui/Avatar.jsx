import { resolveMediaUrl } from '../../utils/media';

const PALETTE = ['bg-[#5A2A83]', 'bg-[#2F6F5E]', 'bg-[#8A4B2A]', 'bg-[#335C81]', 'bg-[#7A3550]', 'bg-[#4A4A4A]'];

export default function Avatar({ stuId = '', nickname = '', size = 40, src = '' }) {
  let hash = 0;
  for (const ch of stuId) hash = (hash * 31 + ch.charCodeAt(0)) % PALETTE.length;
  return (
    <div style={{ width: size, height: size }}
      className={`${PALETTE[hash]} text-white font-bold flex items-center justify-center shrink-0 overflow-hidden`}>
      {src ? (
        <img src={resolveMediaUrl(src)} alt="" className="w-full h-full object-cover" />
      ) : (
        (nickname || '同').slice(0, 1)
      )}
    </div>
  );
}
