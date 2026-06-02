export default function TopBar() {
  return (
    <header className="flex items-center h-12 px-6 border-b border-border bg-white flex-shrink-0">
      <h1 className="text-lg font-semibold text-primary">DocQuery</h1>
      <span className="ml-3 text-xs text-secondary">
        Ask questions across your documents
      </span>
    </header>
  );
}
