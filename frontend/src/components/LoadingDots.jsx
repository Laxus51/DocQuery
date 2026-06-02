export default function LoadingDots() {
  return (
    <div className="flex items-center gap-1.5 py-3 px-4">
      <span className="loading-dot w-1.5 h-1.5 rounded-full bg-muted inline-block" />
      <span className="loading-dot w-1.5 h-1.5 rounded-full bg-muted inline-block" />
      <span className="loading-dot w-1.5 h-1.5 rounded-full bg-muted inline-block" />
    </div>
  );
}
