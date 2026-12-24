export default function Loading() {
  return (
    <div className="relative overflow-hidden" role="status" aria-label="Loading">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex items-center gap-3">
          <span className="h-px w-10 bg-[#D6AD55]" aria-hidden="true" />
          <div className="skeleton h-3 w-36" />
        </div>
        <div className="skeleton mt-6 h-12 w-full max-w-xl" />
        <div className="skeleton mt-4 h-12 w-full max-w-md" />
        <div className="skeleton mt-6 h-4 w-full max-w-lg" />
        <div className="skeleton mt-2.5 h-4 w-full max-w-sm" />
        <div className="mt-12 grid gap-px border border-[rgba(214,173,85,.14)] bg-[rgba(214,173,85,.14)] sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-[#0A0A0A] p-6">
              <div className="skeleton h-11 w-11" />
              <div className="skeleton mt-6 h-5 w-3/4" />
              <div className="skeleton mt-3 h-3.5 w-full" />
              <div className="skeleton mt-2 h-3.5 w-5/6" />
              <div className="mt-6 h-1.5 overflow-hidden bg-[#202020]">
                <div className="h-full w-1/3 animate-pulse bg-[#D6AD55]" />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.3em] text-[#696969]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#F4D184]" aria-hidden="true" />
          Loading CleanKarachi
        </p>
      </div>
    </div>
  );
}
