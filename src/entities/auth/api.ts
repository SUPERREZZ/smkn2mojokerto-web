import { apiClient } from "@/shared/api/openapi/client";
import type { operations } from "@/shared/api/openapi/schema";
import type { User } from "@/entities/user/model";

export type LoginPayload =
    operations["67d6d0fdd54fba132e1b6f55ca254183"]["requestBody"]["content"]["application/json"];

export type LoginSuccessResponse =
    operations["67d6d0fdd54fba132e1b6f55ca254183"]["responses"][200]["content"]["application/json"];

export async function login(payload: LoginPayload): Promise<{
    token: string;
    user: User;
}> {
    const { data, error } = await apiClient.POST("/login", {
        body: payload,
    });

    if (error || !data) {
        throw new Error("Login gagal, periksa email/password");
    }

    const { token, user } = data as LoginSuccessResponse;

    if (!token || !user) {
        throw new Error("Response login tidak lengkap (token/user kosong)");
    }

    return { token, user };
}
