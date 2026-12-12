import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import {
  BookOpen,
  FolderGit2,
  Lightbulb,
  HeartHandshake,
  Flame,
  Sparkles,
  Terminal,
  ArrowUpRight,
} from 'lucide-react';

const features = [
  {
    title: 'Cerita Kejadian & Mukjizat',
    tag: 'Lore & Plot Twist',
    description: 'Catatan pengalaman hidup, refleksi, mimpi aneh, dan pertolongan tak terduga.',
    href: '/cerita',
    icon: BookOpen,
    cardBg: 'bg-amber-50',
    iconBg: 'bg-amber-300 text-zinc-900',
    tagBg: 'bg-amber-200/80 text-amber-950',
  },
  {
    title: 'Projek Pribadi & Company',
    tag: 'Karya Nyata',
    description: 'Daftar sistem yang lagi dirakit maupun yang sudah berhasil rilis ke dunia.',
    href: '/projek',
    icon: FolderGit2,
    cardBg: 'bg-sky-50',
    iconBg: 'bg-sky-300 text-zinc-900',
    tagBg: 'bg-sky-200/80 text-sky-950',
  },
  {
    title: 'Kumpulan Ide Gila',
    tag: 'Lab Eksperimen',
    description: 'Isi kepala yang terlalu ramai—silakan uji, kritik, atau kasih saran liar di sini.',
    href: '/ide',
    icon: Lightbulb,
    cardBg: 'bg-violet-50',
    iconBg: 'bg-violet-300 text-zinc-900',
    tagBg: 'bg-violet-200/80 text-violet-950',
  },
  {
    title: 'Saling Bantu',
    tag: 'Sirkel Positif',
    description: 'Katalog jasa, makanan, dan minuman milik teman-teman yang wajib dilarisi.',
    href: '/saling-bantu',
    icon: HeartHandshake,
    cardBg: 'bg-emerald-50',
    iconBg: 'bg-emerald-300 text-zinc-900',
    tagBg: 'bg-emerald-200/80 text-emerald-950',
  },
  {
    title: 'Quest Board',
    tag: 'Misi & Info Loker',
    description: 'Papan pengumuman kalau saya lagi butuh jasa cepat atau ada info lowongan kerja yang bisa digarap bareng.',
    href: '/quest-board',
    icon: Flame,
    cardBg: 'bg-rose-50 sm:col-span-2',
    iconBg: 'bg-rose-400 text-white',
    tagBg: 'bg-rose-200/80 text-rose-950',
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const { error } = await supabase.from('posts').select('id').limit(1);

  return (
    <div className="space-y-10 py-2">
      {/* Status Server Markas (Pengganti status teknis kaku) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-zinc-900 bg-white px-4 py-3 text-xs font-semibold shadow-[3px_3px_0px_0px_#18181b]">
        <span className="inline-flex items-center gap-2 text-zinc-800">
          <Terminal className="h-4 w-4 text-blue-600" />
          <span>STATUS MARKAS & OTAK:</span>
        </span>
        {error ? (
          <span className="rounded-full border border-red-900 bg-red-100 px-3 py-0.5 text-red-700">
            Server Lagi Ngambek ({error.message})
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-emerald-300 px-3 py-0.5 text-zinc-900">
            <span className="h-2 w-2 animate-pulse rounded-full bg-zinc-900" />
            Online & Overthinking Ready
          </span>
        )}
      </div>

      {/* Hero Section */}
      <section className="relative rounded-3xl border-2 border-zinc-900 bg-white p-7 shadow-[6px_6px_0px_0px_#18181b] sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-amber-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Markas Digital Pribadi</span>
        </div>

        <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-5xl">
          Selamat datang di{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-sky-300 px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            my kisah
          </span>{' '}
          saya.
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
          Saya adalah orang yang aneh—bisa dibilang sedikit gila—dan sedang membangun sebuah{' '}
          <strong className="font-bold text-zinc-900 underline decoration-amber-400 decoration-4 underline-offset-4">
            dinasti baru
          </strong>
          . Website ini dibuat untuk portofolio sekaligus tempat menyalurkan isi otak yang
          tidak bisa berhenti berpikir, biar jadi sesuatu yang bermakna (dan sesekali nyeleneh).
        </p>
      </section>

      {/* Grid Bento 5 Fitur Utama */}
      <section className="grid gap-5 sm:grid-cols-2">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex flex-col justify-between rounded-2xl border-2 border-zinc-900 p-6 shadow-[4px_4px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[7px_7px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${item.cardBg}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`inline-flex rounded-xl border-2 border-zinc-900 p-3 shadow-[2px_2px_0px_0px_#18181b] transition-transform group-hover:rotate-6 ${item.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <span
                    className={`rounded-full border border-zinc-900/20 px-2.5 py-0.5 text-xs font-bold ${item.tagBg}`}
                  >
                    {item.tag}
                  </span>
                </div>

                <h2 className="mt-4 flex items-center gap-1.5 text-xl font-extrabold text-zinc-900">
                  <span>{item.title}</span>
                  <ArrowUpRight className="h-5 w-5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </h2>

                <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}