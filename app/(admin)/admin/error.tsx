"use client";

import * as React from "react";
import Link from "next/link";

export default function StudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[studio] Unhandled error", error);
  }, [error]);

  return (
    <main className="flex min-h-svh items-center justify-center px-page py-16">
      <div className="w-full max-w-[520px]">
        <p className="u-label text-accent">Studio / error</p>
        <h1 className="u-display mt-4 text-title text-ink">
          The desk could not load
        </h1>
        <p className="mt-4 text-small text-ink-muted">
          This is a server-side failure, not a missing page. If you are on a
          Vercel Preview deployment, confirm that the Supabase URL and
          publishable key are added to the Preview environment and that the
          deployment was rebuilt after saving them.
        </p>
        {error.digest ? (
          <p className="u-label mt-6 text-ink-muted">Error {error.digest}</p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="u-label inline-flex min-h-[44px] items-center border border-accent bg-accent px-4 py-2 text-accent-ink hover:bg-accent-hover"
          >
            Try again
          </button>
          <Link
            href="/"
            className="u-label inline-flex min-h-[44px] items-center border border-line px-4 py-2 text-ink-muted hover:text-ink"
          >
            Back to site
          </Link>
        </div>
      </div>
    </main>
  );
}
