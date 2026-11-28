import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/cms/auth";
import { loginAction } from "../actions";
import { SubmitButton } from "./submit-button";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing: "Email and password are required.",
  invalid: "That email and password do not match an account.",
  "not-admin": "This account is signed in but is not on the Studio allowlist.",
  config:
    "Supabase is not configured for this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the Preview environment in Vercel, then redeploy.",
  auth: "Supabase Auth could not be reached. Check the project status and try again.",
};

type PageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const context = await getAdmin();
  if (context.user && context.admin) redirect("/admin");

  const { error } = await searchParams;
  const message = error ? ERRORS[error] : undefined;

  return (
    <main className="flex min-h-svh items-center justify-center px-page py-16">
      <div className="w-full max-w-[420px]">
        <p className="u-label text-ink-muted">
          <span className="text-accent">ZM</span> / Studio
        </p>
        <h1 className="u-display mt-6 text-title text-ink">Content desk</h1>
        <p className="mt-4 max-w-[36ch] text-small text-ink-muted">
          Sign in to update projects and site content. Every write is checked
          against the Supabase admin allowlist.
        </p>

        <form action={loginAction} className="mt-10 border-t border-line pt-6">
          <label htmlFor="email" className="u-label block text-ink-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-2 min-h-[44px] w-full border border-line bg-surface-elevated px-3 py-2 text-body text-ink outline-none focus-visible:border-accent"
          />

          <label
            htmlFor="password"
            className="u-label mt-5 block text-ink-muted"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-2 min-h-[44px] w-full border border-line bg-surface-elevated px-3 py-2 text-body text-ink outline-none focus-visible:border-accent"
          />

          {message ? (
            <p
              role="alert"
              className="mt-5 border-l-2 border-accent pl-3 text-small text-ink"
            >
              {message}
            </p>
          ) : null}

          <div className="mt-8 flex items-center justify-between gap-4">
            <SubmitButton pendingLabel="Signing in…">Enter studio</SubmitButton>
            <Link href="/" className="link-wipe u-label text-ink-muted">
              View site
            </Link>
          </div>
        </form>

        <p className="u-label mt-10 text-ink-muted">
          Supabase auth · row level security
        </p>
      </div>
    </main>
  );
}
