export default function SourcePill({ filename, pageNumber }) {
  return (
    <span className="inline-block text-xs text-pill-text bg-pill rounded-pill px-2 py-0.5 mr-1.5 mb-1">
      {filename} · p.{pageNumber}
    </span>
  );
}
