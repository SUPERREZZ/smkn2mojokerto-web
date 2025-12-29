"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/useAuthStore";
import { useMe } from "@/features/auth/useMe";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { token, hasHydrated, clearAuth } = useAuthStore();
  const { data: user, isLoading, isError } = useMe();

  useEffect(() => {
    if (!hasHydrated) return;

    // tidak ada token → belum login
    if (!token) {
      router.replace("/login");
      return;
    }
  }, [hasHydrated, token, router]);

  useEffect(() => {
    if (!token) return;

    if (isError) {
      // token invalid / expired → bersihkan & lempar ke login
      clearAuth();
      router.replace("/login");
    }
  }, [isError, token, clearAuth, router]);

  if (!hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-slate-500">Memeriksa sesi pengguna...</p>
      </div>
    );
  }

  if (!token) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-slate-500">Memuat profil pengguna...</p>
      </div>
    );
  }
  return <>{children}</>;
}
