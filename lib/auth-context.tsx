"use client";
// =============================================================================
// LibSpace — Auth Context
// Simulasi autentikasi client-side berbasis LocalStorage.
// Tidak ada JWT/server session — hanya menyimpan userId yang aktif.
// =============================================================================

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  getUsers,
  getSessionUserId,
  setSessionUserId,
  initializeStorage,
  syncOverdueStatus,
} from "./storage";
import { User } from "./types";

// -----------------------------------------------------------------------------
// Context Shape
// -----------------------------------------------------------------------------
interface AuthContextValue {
  /** User yang sedang aktif/login. null = belum login. */
  currentUser: User | null;
  /** Semua user yang tersedia (untuk fitur switch akun) */
  allUsers: User[];
  /** Loading state saat menginisialisasi dari LocalStorage */
  isLoading: boolean;
  /** Login dengan mencocokkan email dan password */
  login: (email: string, password: string) => boolean;
  /** Switch langsung ke akun lain (untuk kemudahan testing) */
  switchUser: (userId: string) => void;
  /** Logout — hapus session */
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Inisialisasi: jalankan sekali setelah mount (client-side only)
  useEffect(() => {
    // 1. Seed data default jika localStorage masih kosong
    initializeStorage();
    // 2. Sinkronisasi status overdue setiap kali aplikasi dibuka
    syncOverdueStatus();
    // 3. Muat semua user
    const users = getUsers();
    setAllUsers(users);
    // 4. Restore session jika ada
    const savedId = getSessionUserId();
    if (savedId) {
      const savedUser = users.find((u) => u.id === savedId) ?? null;
      setCurrentUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  /**
   * Login dengan email dan password. Mengembalikan true jika berhasil, false jika tidak cocok.
   */
  const login = useCallback((email: string, password: string): boolean => {
    const users = getUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase().trim() &&
        u.password === password
    );
    if (!found) return false;
    setCurrentUser(found);
    setSessionUserId(found.id);
    return true;
  }, []);

  /**
   * Switch langsung ke akun lain berdasarkan userId.
   * Fitur ini mempermudah pengujian multi-role tanpa harus logout/login ulang.
   */
  const switchUser = useCallback((userId: string) => {
    const users = getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    setCurrentUser(target);
    setSessionUserId(target.id);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setSessionUserId(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ currentUser, allUsers, isLoading, login, switchUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// -----------------------------------------------------------------------------
// Hook
// -----------------------------------------------------------------------------
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
