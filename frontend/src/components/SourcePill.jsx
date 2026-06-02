function formatFilename(filename) {
  const name = filename.replace(/\.pdf$/i, "");
  const spaced = name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ");
  if (spaced.length > 24) {
    return spaced.slice(0, 22) + "…";
  }
  return spaced;
}

export default function SourcePill({ index, filename, pageNumber }) {
  return (
    <span
      className="inline-flex items-center text-xs text-pill-text bg-pill rounded-pill px-2 py-0.5 max-w-[220px] flex-shrink-0"
      title={`${filename} · page ${pageNumber}`}
    >
      {index && (
        <span className="font-semibold mr-1.5 bg-border px-1 py-0.5 rounded text-[10px] leading-none text-primary">
          {index}
        </span>
      )}
      <span className="truncate">{formatFilename(filename)}</span>
      <span className="flex-shrink-0 ml-1">· p.{pageNumber}</span>
    </span>
  );
}
