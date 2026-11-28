import type { Metadata } from "next";
import { requireAdmin } from "@/lib/cms/auth";
import { changePasswordAction } from "../../actions";
import { SubmitButton } from "../../login/submit-button";

export const metadata: Metadata = { title: "Account" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  short: "Use at least 12 characters.",
  mismatch: "The two passwords do not match.",
  update: "Supabase could not update the password. Try again.",
};

type PageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminAccountPage({ searchParams }: PageProps) {
  const { user } = await requireAdmin();
  const { ok, error } = await searchParams;
  const message = error ? ERRORS[error] : undefined;

  return (
    <div className="max-w-[560px]">
      <div className="border-b border-line pb-5">
        <p className="u-label text-accent">CMS / account</p>
        <h1 className="u-display mt-3 text-title text-ink">Account</h1>
      </div>

      <dl className="mt-6 border border-line">
        <div className="flex items-baseline justify-between gap-4 border-b border-line px-4 py-3">
          <dt className="u-label text-ink-muted">Signed in as</dt>
          <dd className="text-small text-ink">{user?.email}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="u-label text-ink-muted">Access</dt>
          <dd className="text-small text-ink">Studio allowlist · Supabase Auth</dd>
        </div>
      </dl>

      <form action={changePasswordAction} className="mt-8 border-t border-line pt-6">
        <h2 className="u-label text-ink">Change password</h2>
        <p className="mt-2 max-w-[48ch] text-small text-ink-muted">
          The first password was generated during setup. Replace it before
          sharing the Studio URL with anyone.
        </p>

        <label htmlFor="password" className="u-label mt-5 block text-ink-muted">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={12}
          autoComplete="new-password"
          required
          className="mt-2 min-h-[44px] w-full border border-line bg-surface-elevated px-3 py-2 text-body text-ink outline-none focus-visible:border-accent"
        />

        <label
          htmlFor="confirmation"
          className="u-label mt-5 block text-ink-muted"
        >
          Confirm new password
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          minLength={12}
          autoComplete="new-password"
          required
          className="mt-2 min-h-[44px] w-full border border-line bg-surface-elevated px-3 py-2 text-body text-ink outline-none focus-visible:border-accent"
        />

        {message ? (
          <p role="alert" className="mt-5 border-l-2 border-accent pl-3 text-small text-ink">
            {message}
          </p>
        ) : null}
        {ok ? (
          <p role="status" className="mt-5 border-l-2 border-line-strong pl-3 text-small text-ink">
            Password updated.
          </p>
        ) : null}

        <div className="mt-6">
          <SubmitButton pendingLabel="Updating…">Update password</SubmitButton>
        </div>
      </form>
    </div>
  );
}
