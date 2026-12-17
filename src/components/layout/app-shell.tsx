"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { usePlatform } from "@/components/providers/platform-provider";
import { cn, getInitials } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/introductions", label: "Introductions", icon: GitBranch },
  { href: "/settings/matching", label: "Matching & Templates", icon: SlidersHorizontal },
];

function SidebarNavLinks({
  layoutGroup,
  onNavigate,
}: {
  layoutGroup: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "text-slate-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`sidebar-pill-${layoutGroup}`}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute inset-0 rounded-md bg-slate-100 border border-slate-200/80"
              />
            ) : null}
            <Icon
              className={cn(
                "relative z-10 h-4 w-4",
                active ? "text-slate-900" : "text-slate-400",
              )}
            />
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

function NavFallback() {
  return (
    <div className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-slate-600"
          >
            <Icon className="h-4 w-4 text-slate-400" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { currentStaff, schemaReady, isAuthenticated, signOut } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar: Quiet Chrome */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white text-xs font-semibold">
              C
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              Concord
            </span>
          </Link>
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
            OPS
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <Suspense fallback={<NavFallback />}>
            <SidebarNavLinks layoutGroup="desktop" />
          </Suspense>
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px]">
            <span className="text-slate-500">Database</span>
            <span
              className={cn(
                "font-medium",
                schemaReady ? "text-emerald-700" : "text-amber-700",
              )}
            >
              {schemaReady ? "PostgreSQL Live" : "Schema Pending"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-medium text-slate-700">
              {getInitials(currentStaff.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-900">
                {currentStaff.fullName}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {currentStaff.title ?? currentStaff.role}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/"
              className="flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
            >
              Site
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
            ) : (
              <Link
                href="/login"
                className="flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-3 w-3" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex flex-1 flex-col lg:pl-60 min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white text-xs font-semibold">
              C
            </div>
            <span className="text-sm font-semibold text-slate-900">Concord</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </header>

        <AnimatePresence>
          {mobileOpen ? (
            <div className="fixed inset-0 z-40 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 bg-slate-900/25"
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
                className="fixed inset-y-0 left-0 w-60 bg-white border-r border-slate-200 p-3 flex flex-col"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-sm font-semibold text-slate-900">
                    Concord
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1 rounded-md text-slate-500 hover:bg-slate-100"
                    aria-label="Close navigation"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="mt-3 space-y-1 flex-1">
                  <Suspense fallback={<NavFallback />}>
                    <SidebarNavLinks
                      layoutGroup="mobile"
                      onNavigate={() => setMobileOpen(false)}
                    />
                  </Suspense>
                </nav>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
