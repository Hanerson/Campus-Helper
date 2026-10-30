import { Inbox } from 'lucide-react';

export default function EmptyState({ title, hint, action }) {
  return (
    <div className="py-20 flex flex-col items-center justify-center gap-3 text-center">
      <Inbox size={36} className="text-gray-300" />
      <div className="font-bold text-gray-700">{title}</div>
      {hint && <div className="text-sm text-muted max-w-md">{hint}</div>}
      {action}
    </div>
  );
}
