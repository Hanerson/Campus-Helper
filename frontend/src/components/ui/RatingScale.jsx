export default function RatingScale({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="评分（1-10 分）">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          aria-label={`${n} 分`} onClick={() => onChange(n)}
          className={`h-9 flex-1 text-xs font-bold border ${value >= n
            ? 'bg-brand text-white border-brand'
            : 'bg-white text-gray-400 border-line hover:border-brand'}`}>
          {n}
        </button>
      ))}
    </div>
  );
}
