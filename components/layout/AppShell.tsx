"use client";
// =============================================================================
// LibSpace — AppShell Component (SVG spinner, no emoji)
// =============================================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Navbar } from "./Navbar";
import { ToastContainer } from "@/components/ui/Toast";

interface AppShellProps {
  children: React.ReactNode;
  requireRole?: "member" | "librarian";
}

export function AppShell({ children, requireRole }: AppShellProps) {
  const { currentUser, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!currentUser) { router.replace("/login"); return; }
    if (requireRole && currentUser.role !== requireRole) {
      router.replace(currentUser.role === "librarian" ? "/librarian" : "/member");
    }
  }, [currentUser, isLoading, requireRole, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-5">
          {/* SVG spinner — ganti dari emoji */}
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-[3px] border-slate-100" />
            <div className="absolute inset-0 w-14 h-14 rounded-full border-[3px] border-transparent border-t-blue-600 animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-700">Memuat LibSpace</p>
            <p className="text-xs text-slate-400 mt-1">Menyiapkan data lokal...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) return null;
  if (requireRole && currentUser.role !== requireRole) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
      <ToastContainer />
    </div>
  );
}
