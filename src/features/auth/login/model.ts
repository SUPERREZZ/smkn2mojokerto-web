"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login, type LoginPayload } from "@/entities/auth/api";
import { useAuthStore } from "@/shared/store/useAuthStore";
import { getDashboardPathForUser } from "@/shared/lib/route";

export function useLogin() {
  const setToken = useAuthStore((s) => s.setToken);
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: LoginPayload) => login(values),
    onSuccess: ({ user, token }) => {
      setToken(token);
      queryClient.invalidateQueries({ queryKey: ["me"] });
      const target = getDashboardPathForUser(user);
      router.replace(target);
    },
  });
}
