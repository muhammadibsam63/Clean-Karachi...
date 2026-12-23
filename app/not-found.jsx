import Link from "next/link";
export const metadata = { title: "Page Not Found" };
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-28 text-center">
      <p className="font-display text-7xl font-extrabold text-gold">404</p>
      <h1 className="font-display mt-4 text-3xl font-extrabold">This street does not exist</h1>
      <p className="mt-3 max-w-md text-sub">The page you are looking for was moved or never existed. Head back home or report the waste you came for.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold">Go Home</Link>
        <Link href="/report-waste" className="btn-ghost">Report Waste</Link>
        <Link href="/live-map" className="btn-ghost">Live Map</Link>
      </div>
    </div>
  );
}
