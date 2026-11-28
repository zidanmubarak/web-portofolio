import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/account", label: "Account" },
];

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 md:px-8">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="u-label text-ink">
              <span className="text-accent">ZM</span> / Studio
            </Link>
            <nav aria-label="Studio" className="flex items-center gap-4">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="u-label text-ink-muted transition-colors duration-micro hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="u-label hidden text-ink-muted sm:inline">
              {user?.email}
            </span>
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="u-label text-ink-muted transition-colors duration-micro hover:text-ink"
            >
              View site ↗
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="u-label min-h-[36px] border border-line px-3 py-2 text-ink-muted transition-colors duration-micro hover:border-line-strong hover:text-ink"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-5 py-10 md:px-8 md:py-14">
        {children}
      </main>
    </div>
  );
}
