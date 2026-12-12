import { createClient } from '@/lib/supabase/server';
import CeritaList from '@/components/CeritaList';
import type { Post } from '@/types/database';
import { BookOpen, Sparkles } from 'lucide-react';

export default async function CeritaPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  const posts = (data as Post[]) || [];

  return (
    <div className="space-y-8">
      {/* Header Halaman Cerita */}
      <section className="rounded-3xl border-2 border-zinc-900 bg-amber-50 p-6 shadow-[6px_6px_0px_0px_#18181b] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-amber-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lore, Mukjizat & Plot Twist</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-bold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
            <BookOpen className="h-3.5 w-3.5 text-amber-600" />
            <span>{posts.length} Arsip Kisah</span>
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Cerita Kejadian,{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            Mukjizat, Mistis
          </span>{' '}
          & Mimpi
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Dokumentasi pengalaman nyata yang kadang di luar nalar—mulai dari pertolongan
          dadakan pas lagi kepepet, kejadian mistis bikin merinding, refleksi hidup, sampai
          bunga tidur absurd yang sayang kalau dilupakan.
        </p>
      </section>

      {/* Daftar & Filter Cerita */}
      <CeritaList posts={posts} />
    </div>
  );
}