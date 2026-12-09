"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/client/store";
import { ThemeToggleIcon } from "./theme-toggle";
import { GithubMark, Icon, Mark, type IconName } from "./icons";

export const REPO_URL = "https://github.com/bhnsadhu/dishwise";

const TABS: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: "home", match: (p) => p === "/" || p.startsWith("/m/") || p.startsWith("/restaurants/") || p === "/menus" },
  { href: "/scan", label: "Scan", icon: "camera", match: (p) => p === "/scan" },
  { href: "/taste", label: "Taste", icon: "sliders", match: (p) => p === "/taste" },
  { href: "/notebook", label: "Saved", icon: "heart", match: (p) => p === "/notebook" },
];

/** Desktop links: the three things you do, nothing else. */
const LINKS: { href: string; label: string; match: (p: string) => boolean }[] = [
  { href: "/scan", label: "Scan a menu", match: (p) => p === "/scan" },
  { href: "/taste", label: "Your taste", match: (p) => p === "/taste" },
  { href: "/notebook", label: "Saved", match: (p) => p === "/notebook" },
  { href: "/how", label: "How it works", match: (p) => p === "/how" },
];

export function AppShell() {
  const path = usePathname();
  const { account } = useStore();
  return <ShellBars path={path} signedIn={account.status === "signed-in"} />;
}

/** Floating pill top bar + phone bottom tab bar. Also used (pathless) as the Suspense fallback. */
export function ShellBars({ path = "", signedIn = false }: { path?: string; signedIn?: boolean }) {
  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 rounded-full border border-line bg-bar pl-4 pr-2 shadow-[var(--float)] backdrop-blur-xl md:h-16 md:pl-6">
          <Link href="/" className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.03em]">
            <Mark size={28} />
            Dishwise
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {LINKS.map((t) => {
              const on = t.match(path);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-10 items-center rounded-full px-3.5 text-[15px] font-medium transition-colors ${on ? "bg-surf text-ink" : "text-sub hover:text-ink"}`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link href="/account" aria-label={signedIn ? "Account" : "Log in"} className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-surf md:hidden">
              <Icon name="user" size={20} />
            </Link>
            <ThemeToggleIcon />
            <Link
              href="/account"
              aria-current={path === "/account" ? "page" : undefined}
              className="hidden min-h-10 items-center rounded-full px-3.5 text-[15px] font-medium text-ink hover:bg-surf md:flex"
            >
              {signedIn ? "Account" : "Log in"}
            </Link>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm min-h-10 md:min-h-11">
              <GithubMark size={17} />
              <span className="sr-only sm:not-sr-only">Repository</span>
              <span className="sr-only"> on GitHub (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </header>

      <nav
        aria-label="Tabs"
        className="fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 grid grid-cols-4 rounded-full border border-line bg-bar p-1.5 shadow-[var(--float)] backdrop-blur-xl md:hidden"
      >
        {TABS.map((t) => {
          const on = t.match(path);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={`grid min-h-12 content-center justify-items-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${on ? "bg-act text-act-ink" : "text-sub"}`}
            >
              <Icon name={t.icon} size={21} />
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
