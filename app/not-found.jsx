import Link from "next/link";
export const metadata = { title: "Page Not Found" };

function Skyline() {
  const buildings = [
    [0, 90, 46], [50, 140, 38], [92, 70, 52], [148, 180, 42], [194, 110, 56], [254, 210, 40],
    [298, 84, 48], [350, 156, 36], [390, 96, 58], [452, 196, 44], [500, 120, 40], [544, 168, 52],
    [600, 76, 42], [646, 146, 38], [688, 104, 56], [748, 188, 42], [794, 88, 50], [848, 132, 44],
    [896, 172, 38], [938, 98, 62],
  ];
  return (
    <svg viewBox="0 0 1000 240" className="h-auto w-full" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <circle cx="820" cy="52" r="34" fill="none" stroke="rgba(214,173,85,.5)" />
      <circle cx="820" cy="52" r="52" fill="none" stroke="rgba(214,173,85,.18)" strokeDasharray="3 7" />
      {buildings.map(([x, h, w], i) => (
        <g key={i}>
          <rect x={x} y={240 - h} width={w} height={h} fill="#0A0A0A" stroke="rgba(214,173,85,.35)" />
          {Array.from({ length: Math.floor(h / 26) }).map((_, r) =>
            Array.from({ length: Math.max(1, Math.floor(w / 16)) }).map((_, c) => (
              <rect key={`${r}-${c}`} x={x + 7 + c * 16} y={240 - h + 10 + r * 26} width="6" height="9"
                fill={(i * 7 + r * 3 + c) % 4 === 0 ? "#F4D184" : "rgba(214,173,85,.22)"} />
            )))}
        </g>
      ))}
      <line x1="0" y1="239" x2="1000" y2="239" stroke="#D6AD55" strokeWidth="2" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true"
        style={{ backgroundImage: "linear-gradient(rgba(214,173,85,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(214,173,85,.05) 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pb-0 pt-20 text-center sm:pt-28">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.35em] text-[#D6AD55]">
          <span className="h-px w-10 bg-[#D6AD55]" />Page Not Found<span className="h-px w-10 bg-[#D6AD55]" />
        </p>
        <p className="font-display mt-4 text-[clamp(110px,28vw,260px)] font-extrabold leading-[0.9] tracking-tighter text-[#F8F8F8]">
          4<span className="text-[#F4D184]">0</span>4
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">This street does not exist</h1>
        <p className="mt-4 max-w-md leading-relaxed text-[#A1A1A1]">The page you are looking for was moved or never existed. Head back home or report the waste you came for.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-gold">Go Home</Link>
          <Link href="/report-waste" className="btn-ghost">Report Waste</Link>
          <Link href="/live-map" className="btn-ghost">Live Map</Link>
        </div>
        <div className="mt-14 w-full max-w-4xl"><Skyline /></div>
      </div>
    </div>
  );
}
