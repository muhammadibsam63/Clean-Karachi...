"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faRotateRight } from "@fortawesome/free-solid-svg-icons";

export default function ErrorPage({ error, reset }) {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true"
        style={{ backgroundImage: "linear-gradient(rgba(214,173,85,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(214,173,85,.05) 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:py-32">
        <span className="flex h-16 w-16 items-center justify-center border border-[#D6AD55] text-2xl text-[#F4D184]">
          <FontAwesomeIcon icon={faTriangleExclamation} />
        </span>
        <p className="mt-7 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.35em] text-[#D6AD55]">
          <span className="h-px w-10 bg-[#D6AD55]" />Unexpected Error<span className="h-px w-10 bg-[#D6AD55]" />
        </p>
        <h1 className="font-display mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">Something went<br /><span className="text-[#F4D184]">wrong.</span></h1>
        <p className="mt-5 max-w-md break-words leading-relaxed text-[#A1A1A1]">{error?.message || "An unexpected error occurred. Your data is safe — please try again."}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="btn-gold"><FontAwesomeIcon icon={faRotateRight} /> Try Again</button>
          <Link href="/" className="btn-ghost">Go Home</Link>
        </div>
      </div>
    </div>
  );
}
