'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  ShieldAlert,
  KeyRound,
  Eye,
  EyeOff,
  ArrowLeft,
  Siren,
  DoorOpen,
} from 'lucide-react';

export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    // Gunakan full reload agar cookie auth langsung terbaca oleh server /admin
    window.location.href = '/admin';
  }

  return (
    <div className="mx-auto max-w-md py-6 sm:py-10">
      {/* Jalur Evakuasi Buat Pengunjung Nyasar */}
      <div className="mb-4 flex justify-start">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-3.5 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-200 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Waduh Salah Pintu, Kabur ke Beranda</span>
        </Link>
      </div>

      {/* Kartu Utama Gerbang Login */}
      <div className="overflow-hidden rounded-3xl border-2 border-zinc-900 bg-white shadow-[7px_7px_0px_0px_#18181b]">
        {/* Header Peringatan Ala Garis Polisi */}
        <div className="border-b-2 border-zinc-900 bg-amber-300 px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-rose-400 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
              <Siren className="h-3.5 w-3.5" />
              <span>Zona Terlarang</span>
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-zinc-900">
              KHUSUS OWNER
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl">
            Login{' '}
            <span className="inline-block -rotate-2 rounded-xl border-2 border-zinc-900 bg-white px-2.5 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
              Gua!
            </span>
          </h1>
        </div>

        <div className="p-6 sm:p-7">
          {/* Kotak Pengusir Pengunjung */}
          <div className="rounded-2xl border-2 border-zinc-900 bg-rose-50 p-4 shadow-[3px_3px_0px_0px_#18181b]">
            <p className="text-xs font-bold leading-relaxed text-zinc-900 sm:text-sm">
              Heh, lu ngapain nyasar sampai sini?! Ini pintu dapur khusus buat yang punya
              website.{' '}
              <span className="underline decoration-rose-500 decoration-2 underline-offset-2">
                Pergi sana
              </span>{' '}
              sebelum lu gua suruh bantuin ngerjain revisian!
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {/* Kotak Error Nyeleneh */}
            {errorMsg && (
              <div className="space-y-1 rounded-2xl border-2 border-zinc-900 bg-rose-300 p-3.5 text-xs text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]">
                <div className="flex items-center gap-1.5 font-black uppercase">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Tuh kan ditolak! Dibilangin bukan buat lu:</span>
                </div>
                <p className="font-mono text-[11px] font-bold text-zinc-900/90">
                  ({errorMsg})
                </p>
              </div>
            )}

            {/* Input Email */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-800">
                Email Keramat
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border-2 border-zinc-900 bg-zinc-50 px-3.5 py-2.5 text-sm font-bold text-zinc-900 placeholder:font-medium placeholder:text-zinc-400 focus:bg-white focus:shadow-[3px_3px_0px_0px_#18181b] focus:outline-none"
                placeholder="bukan.email.lu@rahasia.com"
              />
            </div>

            {/* Input Password + Tombol Intip */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-800">
                Mantra Pembuka Gerbang
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 border-zinc-900 bg-zinc-50 py-2.5 pl-3.5 pr-11 text-sm font-bold text-zinc-900 placeholder:font-medium placeholder:text-zinc-400 focus:bg-white focus:shadow-[3px_3px_0px_0px_#18181b] focus:outline-none"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Sembunyikan mantra' : 'Intip mantra'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg border border-zinc-900 bg-amber-200 p-1.5 text-zinc-900 transition hover:bg-amber-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Tombol Masuk */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-300 py-3 text-sm font-black text-zinc-900 shadow-[4px_4px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[6px_6px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <KeyRound className="h-4 w-4 animate-spin" />
                  <span>Lagi Ngecek KTP...</span>
                </>
              ) : (
                <>
                  <DoorOpen className="h-4 w-4" />
                  <span>Buka Brankas Dashboard</span>
                </>
              )}
            </button>
          </form>

          {/* Catatan Kaki Receh */}
          <p className="mt-5 border-t-2 border-dashed border-zinc-200 pt-4 text-center text-[11px] font-bold text-zinc-500">
            Catatan: Percobaan nebak password pakai tanggal lahir mantan otomatis ditolak
            semesta.
          </p>
        </div>
      </div>
    </div>
  );
}