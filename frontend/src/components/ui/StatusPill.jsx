import { STATUS_LABELS } from '../../utils/format';

const TONES = {
  0: 'bg-amber-50 text-amber-700 border-amber-200',
  1: 'bg-blue-50 text-blue-700 border-blue-200',
  2: 'bg-purple-50 text-purple-700 border-purple-200',
  3: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  4: 'bg-gray-100 text-gray-600 border-gray-200',
  5: 'bg-gray-100 text-gray-400 border-gray-200'
};

export default function StatusPill({ status }) {
  const code = Number(status);
  return (
    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold border ${TONES[code] || TONES[0]}`}>
      {STATUS_LABELS[code] || '未知状态'}
    </span>
  );
}
