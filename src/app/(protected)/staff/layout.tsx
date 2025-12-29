"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useMe } from "@/features/auth/useMe";
import { getDashboardPathForUser } from "@/shared/lib/route";

/* ====== MENU STAFF: AKADEMIK vs KEUANGAN ====== */

const MENU_KEUANGAN = [
  {
    label: "Dasbor",
    items: [{ href: "/staff/keuangan/dashboard", label: "Dasbor", icon: "📊" }],
  },
  {
    label: "Tagihan SPP",
    items: [
      {
        href: "/staff/keuangan/tagihan-per-siswa",
        label: "Tagihan per Siswa",
        icon: "👥",
      },
      // { href: "/staff/keuangan/tagihan", label: "Daftar Tagihan", icon: "📋" },
      {
        href: "/staff/keuangan/pembayaran",
        label: "Riwayat Pembayaran",
        icon: "💳",
      },
      {
        href: "/staff/keuangan/laporan-spp",
        label: "Laporan SPP (PDF)",
        icon: "🖨️",
      },
    ],
  },
];

const MENU_AKADEMIK = [
  {
    label: "Dasbor",
    items: [{ href: "/staff/akademik/dashboard", label: "Dasbor", icon: "📊" }],
  },
  {
    label: "Jadwal",
    items: [
      {
        href: "/staff/akademik/jadwal",
        label: "Jadwal Pelajaran",
        icon: "📚",
      },
      {
        href: "/staff/akademik/penugasan",
        label: "Penugasan Mengajar",
        icon: "🧑‍🏫",
      },
    ],
  },
  {
    label: "Data Master",
    items: [
      { href: "/staff/akademik/kelas", label: "Kelas", icon: "🏫" },
      { href: "/staff/akademik/mapel", label: "Mata Pelajaran", icon: "📘" },
    ],
  },
];

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading } = useMe();
  const [menuSearch, setMenuSearch] = useState("");

  // ====== GUARD ROLE STAFF ======
  useEffect(() => {
    if (isLoading || !user) return;

    if (user.role !== "staff" || !user.staff_type) {
      // kalau bukan staff (atau staff_type kosong) lempar ke dashboard default
      const target = getDashboardPathForUser(user);
      router.replace(target);
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-eschool-page-bg">
        <p className="text-sm text-eschool-text-muted">Memuat data staff...</p>
      </div>
    );
  }

  // Pilih menu berdasarkan jenis staff
  const isKeuangan = user.staff_type === "keuangan";
  const menuGroupsBase = isKeuangan ? MENU_KEUANGAN : MENU_AKADEMIK;

  const query = menuSearch.toLowerCase().trim();

  const menuGroups = useMemo(
    () =>
      menuGroupsBase
        .map((group) => ({
          ...group,
          items: query
            ? group.items.filter((item) =>
                item.label.toLowerCase().includes(query)
              )
            : group.items,
        }))
        .filter((group) => group.items.length > 0),
    [menuGroupsBase, query]
  );

  const roleLabel = isKeuangan ? "Staff Keuangan" : "Staff Akademik";

  return (
    <div className="min-h-screen bg-eschool-page-bg text-eschool-text-main">
      <div className="flex h-screen">
        {/* SIDEBAR */}
        <aside className="hidden lg:flex lg:flex-col w-64 bg-eschool-sidebar-bg border-r border-eschool-border-soft">
          {/* Header logo */}
          <div className="h-16 flex items-center gap-3 px-5 border-b border-eschool-border-soft">
            <div className="w-9 h-9 rounded-full bg-eschool-red flex items-center justify-center text-white text-xs font-bold">
              E
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[13px] font-semibold tracking-wide">
                ESCHOOL
              </span>
              <span className="text-[11px] text-eschool-text-muted">
                Siakad Plus
              </span>
            </div>
          </div>

          {/* Search menu */}
          <div className="px-5 py-3 border-b border-eschool-border-soft">
            <input
              type="text"
              placeholder="Cari menu"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              className="w-full text-[11px] border border-eschool-border-soft rounded-full px-3 py-2 focus:outline-none focus:ring-1 focus:ring-eschool-red"
            />
          </div>

          {/* NAV */}
          <nav className="flex-1 overflow-y-auto py-4 text-[13px]">
            {menuGroups.map((group) => (
              <SidebarGroup key={group.label} label={group.label}>
                {group.items.map((item) => (
                  <SidebarItem
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    icon={item.icon}
                    active={
                      pathname === item.href ||
                      pathname.startsWith(item.href + "/")
                    }
                  />
                ))}
              </SidebarGroup>
            ))}

            {query && menuGroups.length === 0 && (
              <p className="px-5 text-[11px] text-eschool-text-muted mt-4">
                Menu tidak ditemukan.
              </p>
            )}
          </nav>
        </aside>

        {/* MAIN AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* TOPBAR */}
          <header className="h-16 bg-white border-b border-eschool-border-soft flex items-center justify-between px-4 md:px-6 shadow-sm">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">SMKN 2 Mojokerto</span>
              <span className="text-[11px] text-eschool-text-muted">
                TA : 2024/2025, Semester Genap
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative inline-flex items-center justify-center w-8 h-8 rounded-full border border-eschool-border-soft">
                <span className="text-[13px]">🔔</span>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-eschool-red-soft flex items-center justify-center text-[11px] font-semibold text-eschool-red">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col text-right leading-tight">
                  <span className="text-xs font-semibold max-w-[140px] truncate">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-eschool-text-muted">
                    {roleLabel}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* CONTENT */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 space-y-4">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ========== SUB KOMPONEN SIDEBAR ========== */

function SidebarGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <p className="px-5 mb-1 text-[11px] font-semibold uppercase tracking-wide text-eschool-text-muted">
        {label}
      </p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function SidebarItem({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon?: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 px-5 py-2.5 text-[13px]
      ${
        active
          ? "bg-eschool-red-soft/40 border-l-4 border-eschool-red text-eschool-red font-semibold"
          : "border-l-4 border-transparent text-eschool-text-main hover:bg-slate-50 hover:border-eschool-red-soft"
      }`}
    >
      <span className="w-4 text-[14px] opacity-70 group-hover:opacity-100">
        {icon}
      </span>
      <span className="flex-1">{label}</span>
    </Link>
  );
}
