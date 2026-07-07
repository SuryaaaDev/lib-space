"use client";
// =============================================================================
// LibSpace — Navbar Component
// =============================================================================

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast-context";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import {
  IconLibrary,
  IconBook,
  IconClipboard,
  IconChevronDown,
  IconLogout,
  IconChartBar,
  IconTag,
} from "@/components/ui/Icons";

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    setShowMenu(false);
    showToast("Berhasil keluar dari sesi.", "info");
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-slate-100/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link
          href={currentUser?.role === "librarian" ? "/librarian" : "/member"}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors">
            <IconLibrary className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
            LibSpace
          </span>
        </Link>

        {/* Nav Links */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-0.5" aria-label="Navigasi utama">
            {currentUser.role === "librarian" ? (
              <>
                <NavLink href="/librarian" pathname={pathname} label="Dashboard" icon={<IconChartBar className="w-4 h-4" />} />
                <NavLink href="/librarian/books" pathname={pathname} label="Kelola Buku" icon={<IconBook className="w-4 h-4" />} />
                <NavLink href="/librarian/categories" pathname={pathname} label="Kategori" icon={<IconTag className="w-4 h-4" />} />
                <NavLink href="/librarian/circulation" pathname={pathname} label="Sirkulasi" icon={<IconClipboard className="w-4 h-4" />} />
              </>
            ) : (
              <>
                <NavLink href="/member" pathname={pathname} label="Katalog" icon={<IconBook className="w-4 h-4" />} />
                <NavLink href="/member/my-loans" pathname={pathname} label="Pinjaman Saya" icon={<IconClipboard className="w-4 h-4" />} />
              </>
            )}
          </nav>
        )}

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="relative">
              {/* User info button */}
              <button
                onClick={() => setShowMenu((v) => !v)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors text-left"
                aria-haspopup="menu"
                aria-expanded={showMenu}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-semibold text-sm shrink-0 shadow-sm">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-slate-800 leading-tight">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-slate-400 leading-tight">
                    {currentUser.role === "librarian" ? "Pustakawan" : "Anggota"}
                  </p>
                </div>
                <IconChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${showMenu ? "rotate-180" : ""}`}
                />
              </button>

              {/* Dropdown */}
              {showMenu && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-scale-in"
                  role="menu"
                >
                  {/* User info header */}
                  <div className="px-4 py-3 border-b border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm">
                        {currentUser.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                        <div className="mt-1">
                          <Badge variant={currentUser.role === "librarian" ? "info" : "success"}>
                            {currentUser.role === "librarian" ? "Pustakawan" : "Anggota"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Logout */}
                  <div className="pt-1">
                    <button
                      onClick={handleLogout}
                      role="menuitem"
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 transition-colors rounded-b-2xl"
                    >
                      <IconLogout className="w-4 h-4" />
                      Keluar dari akun
                    </button>
                  </div>
                </div>
              )}

              {/* Backdrop */}
              {showMenu && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                  aria-hidden="true"
                />
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center h-9 px-4 text-sm font-medium rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  pathname,
  label,
  icon,
}: {
  href: string;
  pathname: string;
  label: string;
  icon: React.ReactNode;
}) {
  const isActive =
    pathname === href ||
    (href !== "/librarian" && href !== "/member" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={[
        "flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150",
        isActive
          ? "bg-blue-50 text-blue-600"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
      aria-current={isActive ? "page" : undefined}
    >
      {icon}
      {label}
    </Link>
  );
}
