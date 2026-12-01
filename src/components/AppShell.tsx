"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { clsx } from "clsx";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  CookingPot,
  CreditCard,
  LayoutGrid,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: string; boleh: boolean };

const IKON: Record<string, React.ComponentType<{ size?: number }>> = {
  dashboard: LayoutGrid,
  pos: CreditCard,
  orders: ClipboardList,
  tables: Store,
  kds: CookingPot,
  products: Boxes,
  stock: Boxes,
  shift: Wallet,
  reports: BarChart3,
  receipts: ReceiptText,
  users: Users,
  audit: ShieldCheck,
  settings: Settings,
};

export default function AppShell({
  children,
  user,
  outlet,
  nav,
}: {
  children: React.ReactNode;
  user: { name: string; role: string };
  outlet: { name: string; businessMode: string };
  nav: NavItem[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const item = nav.filter((n) => n.boleh);

  async function keluar() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="flex items-center gap-2.5 px-4 py-4">
          <Logo />
          <div className="min-w-0">
            <p className="text-[15px] font-bold leading-tight text-fg">KasirKu</p>
            <p className="truncate text-xs text-muted">{outlet.name}</p>
          </div>
        </div>
        <OutletSwitcher />
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {item.map((n) => {
            const Ikon = IKON[n.icon] ?? LayoutGrid;
            const aktif = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={aktif ? "page" : undefined}
                className={clsx(
                  "flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm transition",
                  aktif ? "bg-brand-50 font-semibold text-brand-700" : "font-medium text-muted hover:bg-base-600 hover:text-fg",
                )}
              >
                <Ikon size={18} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2.5 border-t border-line p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-base-600 text-xs font-bold text-fg">
            {inisial(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted">{user.role.toLowerCase()}</p>
          </div>
          <button
            onClick={keluar}
            title="Keluar"
            aria-label="Keluar"
            className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar mobile */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/95 px-3 py-2.5 backdrop-blur lg:hidden">
          <button onClick={() => setBuka((v) => !v)} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-base-600" aria-label="Menu">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Logo kecil />
            <p className="text-sm font-bold">KasirKu</p>
          </div>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-base-600 text-xs font-bold text-fg">
            {inisial(user.name)}
          </div>
        </header>

        {buka && (
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setBuka(false)}>
            <div className="h-full w-72 max-w-[85%] overflow-y-auto bg-white p-4 shadow-naik" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center gap-2.5 px-1">
                <Logo />
                <div className="min-w-0">
                  <p className="text-[15px] font-bold leading-tight">KasirKu</p>
                  <p className="truncate text-xs text-muted">{outlet.name}</p>
                </div>
              </div>
              <OutletSwitcher />
              <div className="space-y-0.5">
                {item.map((n) => {
                  const Ikon = IKON[n.icon] ?? LayoutGrid;
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setBuka(false)}
                      className={clsx(
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm",
                        pathname.startsWith(n.href) ? "bg-brand-50 font-semibold text-brand-700" : "font-medium text-muted",
                      )}
                    >
                      <Ikon size={18} /> {n.label}
                    </Link>
                  );
                })}
              </div>
              <button
                onClick={keluar}
                className="mt-4 flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={16} /> Keluar
              </button>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

/** "Siti Rahma" → "SR" untuk avatar. */
function inisial(nama: string) {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join("");
}

/** Logo KasirKu: struk dengan sobekan di kotak tinta, titik oranye = transaksi lunas. */
export function Logo({ kecil }: { kecil?: boolean }) {
  return (
    <span
      className={clsx(
        "relative grid shrink-0 place-items-center rounded-xl bg-fg text-white",
        kecil ? "h-8 w-8" : "h-9 w-9",
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[56%] w-[56%]" fill="none" aria-hidden="true">
        <path
          d="M6 3h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 20V3Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M9 8h6M9 11.5h4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-2 ring-white" />
    </span>
  );
}

/** Pindah outlet aktif untuk user yang ditugaskan di lebih dari satu outlet. */
function OutletSwitcher() {
  const [data, setData] = useState<{ aktif: string; outlets: { id: string; name: string }[] } | null>(null);

  useEffect(() => {
    api<{ aktif: string; outlets: { id: string; name: string }[] }>("/api/auth/outlet")
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data || data.outlets.length < 2) return null;
  return (
    <div className="px-3 pb-3">
      <select
        aria-label="Pilih outlet"
        value={data.aktif}
        onChange={async (e) => {
          await api("/api/auth/outlet", { method: "POST", body: JSON.stringify({ outletId: e.target.value }) });
          window.location.assign("/");
        }}
        className="min-h-10 w-full rounded-xl bg-white px-3 text-sm font-semibold text-fg shadow-neu-in outline-none"
      >
        {data.outlets.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}
