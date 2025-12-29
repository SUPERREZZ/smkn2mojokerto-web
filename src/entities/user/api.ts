import { apiClient } from "@/shared/api/openapi/client";
import type { operations } from "@/shared/api/openapi/schema";
import { User } from "./model";

// export type User = components["schemas"]["User"];

type MeOperation = operations["bc2032a379aa97707ccc61511897c120"];

export type MeResponse =
    MeOperation["responses"][200]["content"]["application/json"];

export async function getMe(): Promise<User> {
    const { data, error } = await apiClient.GET("/me", {});

    if (error || !data || !data.user) {
        throw new Error("Gagal mengambil profil user");
    }

    return data.user;
}
