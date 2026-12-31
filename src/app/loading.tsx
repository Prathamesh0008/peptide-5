export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" role="status" aria-live="polite">
      <span className="sr-only">Loading page content…</span>
      <div className="h-4 w-32 bg-lilac/50 animate-pulse mb-4" />
      <div className="h-10 w-2/3 max-w-xl bg-lilac/50 animate-pulse mb-10" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="border border-rule bg-lilac p-4">
            <div className="aspect-square w-full bg-lilac/50 animate-pulse mb-4" />
            <div className="h-5 w-3/4 bg-lilac/50 animate-pulse mb-2" />
            <div className="h-4 w-1/2 bg-lilac/50 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
