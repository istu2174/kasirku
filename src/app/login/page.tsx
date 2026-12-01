"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { clsx } from "clsx";
import { Delete } from "lucide-react";
import { api } from "@/lib/client";
import { Button, Field, Input } from "@/components/ui";
import { Logo } from "@/components/AppShell";

const DEMO = [
  { email: "owner@kasirku.id", pass: "owner123", label: "Owner" },
  { email: "manager@kasirku.id", pass: "manager123", label: "Manager" },
  { email: "kasir@kasirku.id", pass: "kasir123", label: "Kasir" },
  { email: "dapur@kasirku.id", pass: "dapur123", label: "Dapur" },
  { email: "gudang@kasirku.id", pass: "gudang123", label: "Gudang" },
];

type PinInfo = { outlet: { id: string; name: string } | null; users: { id: string; name: string; role: string }[] };

function FormLogin() {
  const params = useSearchParams();
  const [mode, setMode] = useState<"pin" | "email">("email");
  const dev = process.env.NODE_ENV !== "production";
  const [email, setEmail] = useState(dev ? "kasir@kasirku.id" : "");
  const [password, setPassword] = useState(dev ? "kasir123" : "");
  const [pinInfo, setPinInfo] = useState<PinInfo | null>(null);
  const [userPin, setUserPin] = useState<string>("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<PinInfo>("/api/auth/pin")
      .then((d) => {
        setPinInfo(d);
        if (d.users.length) {
          setMode("pin");
          setUserPin(d.users[0].id);
        }
      })
      .catch(() => setPinInfo({ outlet: null, users: [] }));
  }, []);

  function lanjut() {
    const next = params.get("next");
    // Full navigation: layout server membaca cookie sesi baru & redirect sesuai role berjalan bersih.
    window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
  }

  async function masukEmail(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      lanjut();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  }

  async function masukPin(nilai: string) {
    setLoading(true);
    setError(null);
    try {
      await api("/api/auth/pin", { method: "POST", body: JSON.stringify({ userId: userPin, pin: nilai }) });
      lanjut();
    } catch (err) {
      setError(err instanceof Error ? err.message : "PIN salah");
      setPin("");
    } finally {
      setLoading(false);
    }
  }

  function tekan(d: string) {
    if (loading) return;
    const baru = (pin + d).slice(0, 6);
    setPin(baru);
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex items-center gap-2.5">
        <Logo />
        <p className="text-[15px] font-bold">KasirKu</p>
      </div>
      <h1 className="text-[26px] font-bold tracking-tight">Masuk ke kasir</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Kasir pakai PIN, owner & manager pakai email.</p>

      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-base-600 p-1">
        {(["pin", "email"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={clsx(
              "min-h-10 rounded-lg text-sm font-semibold transition",
              mode === m ? "bg-white text-fg shadow-neu" : "text-muted hover:text-fg",
            )}
          >
            {m === "pin" ? "PIN Kasir" : "Email & Password"}
          </button>
        ))}
      </div>

      {mode === "email" ? (
        <form onSubmit={masukEmail} className="space-y-4">
          <Field label="Email">
            <Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Memproses…" : "Masuk"}
          </Button>
          {process.env.NODE_ENV !== "production" && (
          <div className="pt-2">
            <p className="mb-2 text-xs font-medium text-muted">Akun demo</p>
            <div className="flex flex-wrap gap-2">
              {DEMO.map((d) => (
                <button
                  type="button"
                  key={d.email}
                  onClick={() => {
                    setEmail(d.email);
                    setPassword(d.pass);
                  }}
                  className="min-h-9 rounded-lg bg-white px-3 text-xs font-semibold text-fg shadow-neu-sm hover:bg-base-600"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          )}
        </form>
      ) : !pinInfo?.users.length ? (
        <p className="neu-in p-4 text-sm text-muted">
          Perangkat ini belum terdaftar. Login sekali dengan email &amp; password, setelah itu kasir bisa masuk cepat
          dengan PIN.
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-center text-xs text-muted">Outlet: {pinInfo.outlet?.name}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {pinInfo.users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  setUserPin(u.id);
                  setPin("");
                }}
                className={clsx(
                  "min-h-11 rounded-xl px-4 text-sm font-semibold transition",
                  userPin === u.id ? "bg-brand-50 text-brand-700 ring-1 ring-brand-300" : "bg-white text-fg shadow-neu-sm hover:bg-base-600",
                )}
              >
                {u.name} <span className="text-[11px] font-medium capitalize opacity-60">{u.role.toLowerCase()}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-3 py-2" aria-label={`PIN ${pin.length} digit`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                className={clsx("h-3.5 w-3.5 rounded-full", i < pin.length ? "bg-fg" : "bg-base-500")}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button key={d} onClick={() => tekan(d)} className="neu h-16 rounded-xl text-xl font-semibold transition hover:bg-base-700 active:bg-base-600">
                {d}
              </button>
            ))}
            <button onClick={() => setPin("")} className="h-16 rounded-2xl text-sm font-semibold text-muted">
              Hapus
            </button>
            <button onClick={() => tekan("0")} className="neu h-16 rounded-xl text-xl font-semibold transition hover:bg-base-700 active:bg-base-600">
              0
            </button>
            <button
              onClick={() => setPin(pin.slice(0, -1))}
              className="grid h-16 place-items-center rounded-2xl text-muted"
              aria-label="Hapus satu digit"
            >
              <Delete size={20} />
            </button>
          </div>
          <Button size="lg" className="w-full" disabled={loading || pin.length < 4} onClick={() => masukPin(pin)}>
            {loading ? "Memproses…" : "Masuk dengan PIN"}
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-white">
      <section className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <Suspense>
          <FormLogin />
        </Suspense>
      </section>
      <PanelTiket />
    </main>
  );
}

/** Panel kanan: contoh tiket order seperti yang dicetak ke dapur & struk. */
function PanelTiket() {
  const item = [
    { n: "Es Kopi Susu", q: 2, h: "Rp36.000" },
    { n: "Croissant Butter", q: 1, h: "Rp25.000" },
    { n: "Matcha Latte", q: 1, h: "Rp27.000" },
  ];
  return (
    <aside className="relative m-2 hidden flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-fg p-10 text-white lg:flex">
      <div>
        <p className="text-sm font-medium text-white/50">POS untuk kafe, restoran & minimarket</p>
        <h2 className="mt-3 max-w-md text-[40px] font-bold leading-[1.1] tracking-tight">
          Order masuk, dapur tahu, struk tercetak.
        </h2>
      </div>
      <div className="mx-auto w-full max-w-xs rounded-2xl bg-white p-5 text-fg shadow-naik">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Meja 7 · Dine-in</span>
          <span className="font-mono">#A-0142</span>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm">
          {item.map((i) => (
            <li key={i.n} className="flex items-baseline gap-2">
              <span className="w-5 font-mono text-xs text-muted">{i.q}×</span>
              <span className="flex-1">{i.n}</span>
              <span className="uang font-medium">{i.h}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-line pt-4">
          <span className="text-sm text-muted">Total</span>
          <span className="uang text-xl font-bold">Rp88.000</span>
        </div>
        <div className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-brand-500 text-sm font-semibold text-white">
          Bayar QRIS
        </div>
      </div>
      <p className="text-xs text-white/40">Tunai · QRIS · Virtual Account · Kitchen display · Mode offline</p>
    </aside>
  );
}
