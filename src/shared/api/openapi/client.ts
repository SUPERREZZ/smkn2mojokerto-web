// src/shared/api/openapi/client.ts
import createClient from "openapi-fetch";
import type { paths } from "./schema";
import { useAuthStore } from "@/shared/store/useAuthStore";

export const apiClient = createClient<paths>({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});

apiClient.use({
  async onRequest({ request }) {
    if (typeof window === "undefined") return request; // jaga2 di server

    const token = useAuthStore.getState().token;
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }

    return request;
  },
});
