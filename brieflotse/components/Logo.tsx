/** Umschlag mit Lotsenflagge: links weiß, rechts gefüllt. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 36" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="45" height="33" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M24 1.5h18.5a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H24z" fill="currentColor" />
      <path d="M3 5l21 16" stroke="currentColor" strokeWidth="3" fill="none" />
      <path d="M45 5L24 21" stroke="#fff" strokeWidth="3" fill="none" />
    </svg>
  );
}
