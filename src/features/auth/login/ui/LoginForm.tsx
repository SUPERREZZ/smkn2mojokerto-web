"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useLogin } from "../model";
import type { LoginPayload } from "@/entities/auth/api";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPayload>({
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin();

  const onSubmit = (values: LoginPayload) => {
    loginMutation.mutate(values);
  };

  // Brand maroon (mirip mockup)
  const brandFrom = "#7B0F23"; // maroon tua
  const brandTo = "#B14C5C"; // maroon/rose muda

  const inputBase =
    "w-full rounded-xl border bg-white/90 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition " +
    "focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed";

  const emailClassName = useMemo(() => {
    return `${inputBase} ${
      errors.email
        ? "border-red-300 focus:border-red-500 focus:ring-red-500/15"
        : "border-slate-200 focus:border-rose-600 focus:ring-rose-600/15"
    }`;
  }, [errors.email, inputBase]);

  const passwordClassName = useMemo(() => {
    return `${inputBase} pr-12 ${
      errors.password
        ? "border-red-300 focus:border-red-500 focus:ring-red-500/15"
        : "border-slate-200 focus:border-rose-600 focus:ring-rose-600/15"
    }`;
  }, [errors.password, inputBase]);

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-rose-100 px-4 py-10">
      {/* dekorasi halus */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-red-300/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #7B0F23 1px, transparent 1px), linear-gradient(to bottom, #7B0F23 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-rose-100 bg-white/80 backdrop-blur-xl shadow-[0_20px_60px_-25px_rgba(15,23,42,0.35)]">
          <div className="p-6 sm:p-8">
            {/* header */}
            <div className="mb-6 text-center">
              <div
                className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl shadow-md"
                style={{
                  background: `linear-gradient(135deg, ${brandFrom}, ${brandTo})`,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 7l8-4 8 4-8 4-8-4z" />
                  <path d="M4 7v10l8 4 8-4V7" />
                  <path d="M12 11v10" />
                </svg>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Login eSchool
              </h1>
              <p className="mt-1 text-sm text-slate-600">SMKN 2 Mojokerto</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* email */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="nama@contoh.com"
                  className={emailClassName}
                  aria-invalid={!!errors.email}
                  {...register("email", { required: "Email wajib diisi" })}
                  disabled={loginMutation.isPending}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* password */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    className={passwordClassName}
                    aria-invalid={!!errors.password}
                    {...register("password", {
                      required: "Password wajib diisi",
                    })}
                    disabled={loginMutation.isPending}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-2 my-auto inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition"
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Lihat password"
                    }
                    disabled={loginMutation.isPending}
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.58 10.58A3 3 0 0012 15a3 3 0 001.42-.35" />
                        <path d="M9.88 5.09A10.94 10.94 0 0112 5c7 0 10 7 10 7a18.4 18.4 0 01-4.37 5.34" />
                        <path d="M6.61 6.61A18.4 18.4 0 002 12s3 7 10 7a10.94 10.94 0 005.09-1.26" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* error global */}
              {loginMutation.isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2">
                  <p className="text-sm text-red-700">
                    Login gagal, periksa email & password.
                  </p>
                </div>
              )}

              {/* tombol */}
              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="mt-2 w-full rounded-xl py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 active:brightness-95 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: `linear-gradient(90deg, ${brandFrom}, ${brandTo})`,
                }}
              >
                {loginMutation.isPending ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Memproses...
                  </span>
                ) : (
                  "Masuk"
                )}
              </button>

              <p className="pt-2 text-center text-xs text-slate-500">
                Dengan masuk, kamu menyetujui kebijakan penggunaan sistem.
              </p>
            </form>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} eSchool • SMKN 2 Mojokerto
        </p>
      </div>
    </div>
  );
}
