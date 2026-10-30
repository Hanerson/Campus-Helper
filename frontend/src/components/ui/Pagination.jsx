export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex justify-center items-center gap-4 pt-6">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}
        className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft">
        上一页
      </button>
      <span className="text-sm font-mono text-muted bg-white px-4 py-2 border border-line">
        {page} / {totalPages}
      </span>
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)}
        className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft">
        下一页
      </button>
    </div>
  );
}
