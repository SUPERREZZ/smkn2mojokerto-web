"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/entities/user/api";

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });
}
