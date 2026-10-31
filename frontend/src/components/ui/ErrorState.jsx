import { AlertCircle, RotateCw } from 'lucide-react';

export default function ErrorState({ message = '加载失败，请稍后重试', onRetry }) {
  return (
    <div className="py-20 flex flex-col items-center gap-3 text-center">
      <AlertCircle size={36} className="text-red-400" />
      <div className="text-sm text-gray-600">{message}</div>
      {onRetry && (
        <button onClick={onRetry}
          className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover inline-flex items-center gap-2">
          <RotateCw size={14} /> 重新加载
        </button>
      )}
    </div>
  );
}
