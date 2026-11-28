import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview", hint: "What is live" },
  { href: "/admin/projects", label: "Projects", hint: "Selected Work" },
  { href: "/admin/content", label: "Content", hint: "Profile and sections" },
  { href: "/admin/account", label: "Account", hint: "Password" },
];

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-surface-sunken p-6 lg:flex lg:h-svh lg:flex-col lg:sticky lg:top-0">
        <Link href="/admin" className="block">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-accent">
            ZM / Studio
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
            Edit the portfolio without touching code or redeploying.
          </p>
        </Link>

        <nav aria-label="Studio" className="mt-10 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group block border border-transparent px-3 py-3 transition-colors duration-micro hover:border-line hover:bg-surface"
            >
              <span className="block text-[14px] font-medium text-ink group-hover:text-accent">
                {item.label}
              </span>
              <span className="mt-1 block text-[12px] text-ink-muted">
                {item.hint}
              </span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-line pt-4">
          <p className="text-[12px] leading-relaxed text-ink-muted">
            Signed in as
            <br />
            <span className="text-ink">{user?.email}</span>
          </p>
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-[12px] text-ink-muted hover:text-ink"
          >
            View public site ↗
          </Link>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="min-h-[36px] w-full border border-line px-3 py-2 text-[12px] uppercase tracking-[0.08em] text-ink-muted transition-colors duration-micro hover:border-line-strong hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-line bg-surface px-5 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <Link href="/admin" className="text-[12px] font-medium uppercase tracking-[0.12em] text-ink">
              <span className="text-accent">ZM</span> / Studio
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="min-h-[36px] border border-line px-3 text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Sign out
              </button>
            </form>
          </div>
          <nav aria-label="Studio" className="mt-3 flex gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 border border-line px-3 py-2 text-[12px] text-ink-muted"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 border border-line px-3 py-2 text-[12px] text-ink-muted"
            >
              Site ↗
            </Link>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1180px] px-5 py-8 md:px-10 md:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
