"use client";
// =============================================================================
// LibSpace — Modal Component
// Dialog modal reusable dengan overlay dan animasi.
// =============================================================================

import React, { useEffect, useRef } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Lebar modal — default md */
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  // Tutup modal dengan tombol Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Cegah scroll body saat modal terbuka
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    // Overlay — overflow-y-auto agar seluruh area bisa di-scroll jika konten melebihi viewport
    <div
      className="fixed inset-0 z-50 overflow-y-auto p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Wrapper centering — min-h-full agar overlay tetap bisa diklik di area kosong */}
      <div className="flex min-h-full items-center justify-center">
        {/* Panel */}
        <div
          ref={dialogRef}
          className={[
            "w-full bg-white rounded-2xl shadow-2xl my-4",
            "animate-scale-in",
            SIZE_CLASSES[size],
          ].join(" ")}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header — sticky agar tetap terlihat saat body di-scroll */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <h2
              id="modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {title}
            </h2>
            <button
              onClick={onClose}
              aria-label="Tutup modal"
              className="text-slate-400 hover:text-slate-600 transition-colors text-2xl leading-none"
            >
              ×
            </button>
          </div>
          {/* Body */}
          <div className="px-6 py-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
