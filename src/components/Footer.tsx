import Link from 'next/link';
import InstagramIcon from '@/components/InstagramIcon';
import { Crown, Mail, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-12 border-t-2 border-zinc-900 bg-white text-zinc-900">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          {/* Identitas & Tagline */}
          <div className="space-y-2.5">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-lg font-black tracking-tight text-zinc-900"
            >
              <span className="inline-flex h-8 w-8 -rotate-3 items-center justify-center rounded-xl border-2 border-zinc-900 bg-amber-300 shadow-[2px_2px_0px_0px_#18181b] transition-transform group-hover:rotate-3">
                <Crown className="h-4 w-4 text-zinc-900" />
              </span>
              <span>
                My Kisah<span className="text-blue-600">.</span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-zinc-600">
              Dirakit dengan kopi, <span className="font-semibold text-zinc-900">overthinking</span>,
              dan ide-ide sedikit gila demi membangun dinasti baru satu baris kode dalam satu waktu.
            </p>
          </div>

          {/* Tombol Kontak Cepat */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://instagram.com/gilang_bima224"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-pink-200 px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-pink-300 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>@gilang_bima224</span>
            </a>

            <a
              href="mailto:bimosakti151@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-sky-200 px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-sky-300 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Mail className="h-4 w-4" />
              <span>Kirim Email</span>
            </a>
          </div>
        </div>

        {/* Baris Bawah */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t-2 border-dashed border-zinc-300 pt-6 text-xs font-medium text-zinc-600 sm:flex-row">
          <p>
            © 2026 <strong className="font-bold text-zinc-900">My Kisah</strong> — Cerita,
            Projek, Ide Nyeleneh, Saling Bantu & Quest Board.
          </p>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-amber-200 px-3 py-1 font-bold text-zinc-900">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Anti Template Kaku Club</span>
          </span>
        </div>
      </div>
    </footer>
  );
}