import type { User } from "@/entities/user/model";

export function getDashboardPathForUser(user: User): string {
    if (!user.role) return "/login";

    if (user.role === "admin") return "/admin/dashboard";

    if (user.role === "staff") {
        if (user.staff_type === "keuangan") return "/staff/keuangan/dashboard";
        if (user.staff_type === "akademik") return "/staff/akademik/dashboard";
        return "/staff/dashboard";
    }

    if (user.role === "guru") return "/guru/dashboard";
    if (user.role === "orang_tua") return "/orang-tua/dashboard";

    return "/login";
}
