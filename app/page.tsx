"use client";
// =============================================================================
// LibSpace — Root Page
// Redirect otomatis berdasarkan status login dan role.
// =============================================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function RootPage() {
  const { currentUser, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!currentUser) {
      router.replace("/login");
    } else if (currentUser.role === "librarian") {
      router.replace("/librarian");
    } else {
      router.replace("/member");
    }
  }, [currentUser, isLoading, router]);

  // Tampilkan loading spinner sambil redirect berjalan
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Memuat LibSpace...</p>
      </div>
    </div>
  );
}
