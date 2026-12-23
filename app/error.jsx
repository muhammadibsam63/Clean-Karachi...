"use client";
export default function ErrorPage({ error, reset }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-28 text-center">
      <h1 className="font-display text-3xl font-extrabold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sub">{error?.message || "An unexpected error occurred. Your data is safe — please try again."}</p>
      <button onClick={reset} className="btn-gold mt-8">Try Again</button>
    </div>
  );
}
