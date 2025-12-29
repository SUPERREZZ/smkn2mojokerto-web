"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/useAuthStore";
import { useMe } from "@/features/auth/useMe";
import { getDashboardPathForUser } from "@/shared/lib/route";
import { LoginForm } from "@/features/auth/login/ui/LoginForm";

export default function LoginPage() {
  const router = useRouter();
  const { token, hasHydrated } = useAuthStore();
  const { data: user, isLoading } = useMe();

  useEffect(() => {
    if (!hasHydrated) return;

    if (token && user) {
      const target = getDashboardPathForUser(user);
      router.replace(target);
    }
  }, [token, user, hasHydrated, router]);

  if (!hasHydrated || (token && isLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-slate-500">Memeriksa sesi pengguna...</p>
      </div>
    );
  }

  if (token && user) {
    return null;
  }

  return <LoginForm />;
}
