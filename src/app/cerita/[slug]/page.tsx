import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Post, PostCategory } from '@/types/database';
import { ArrowLeft, Calendar, Clock, Sparkles, BookOpen } from 'lucide-react';

const BADGE_META: Record<PostCategory, { label: string; className: string }> = {
  kejadian: {
    label: 'Kejadian Nyata',
    className: 'bg-sky-300 text-zinc-900',
  },
  mukjizat: {
    label: 'Mukjizat & Pertolongan',
    className: 'bg-emerald-300 text-zinc-900',
  },
  mistis: {
    label: 'Mistis & Merinding',
    className: 'bg-purple-300 text-zinc-900',
  },
  mimpi: {
    label: 'Mimpi Absurd',
    className: 'bg-indigo-300 text-zinc-900',
  },
  refleksi: {
    label: 'Refleksi Otak',
    className: 'bg-amber-300 text-zinc-900',
  },
};

export default async function DetailCeritaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!data) {
    notFound();
  }

  const post = data as Post;
  const badge = BADGE_META[post.category] || {
    label: post.category,
    className: 'bg-amber-300 text-zinc-900',
  };
  const readingMinutes = Math.max(
    1,
    Math.ceil(post.content.trim().split(/\s+/).length / 200)
  );
  const dateStr = new Date(post.published_at || post.created_at).toLocaleDateString(
    'id-ID',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  const paragraphs = post.content.split(/\n\s*\n/);

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      {/* Tombol Kembali */}
      <div>
        <Link
          href="/cerita"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-200 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Arsip Cerita</span>
        </Link>
      </div>

      {/* Kartu Utama Artikel */}
      <article className="overflow-hidden rounded-3xl border-2 border-zinc-900 bg-white shadow-[6px_6px_0px_0px_#18181b]">
        {/* Header Cerita */}
        <header className="space-y-5 border-b-2 border-zinc-900 bg-amber-50 p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <span
              className={`rounded-full border-2 border-zinc-900 px-3.5 py-1 shadow-[2px_2px_0px_0px_#18181b] ${badge.className}`}
            >
              {badge.label}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-white px-3 py-1 text-zinc-800">
              <Calendar className="h-3.5 w-3.5 text-amber-600" />
              <span>{dateStr}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-white px-3 py-1 text-zinc-800">
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              <span>{readingMinutes} menit baca</span>
            </span>
          </div>

          <h1 className="text-2xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <div className="rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-[3px_3px_0px_0px_#18181b]">
              <div className="mb-1 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Bocoran Singkat</span>
              </div>
              <p className="text-sm font-medium italic leading-relaxed text-zinc-700 sm:text-base">
                &ldquo;{post.excerpt}&rdquo;
              </p>
            </div>
          )}
        </header>

        {/* Isi Cerita */}
        <div className="space-y-5 p-6 text-base leading-8 text-zinc-800 sm:p-10 sm:text-[17px]">
          {paragraphs.map((para, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        {/* Footer Penutup Cerita */}
        <footer className="flex flex-col items-start justify-between gap-4 border-t-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-5 sm:flex-row sm:items-center sm:px-10">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-700">
            <BookOpen className="h-4 w-4 text-amber-600" />
            <span>Tamat. Plot twist selesai dicatat ke dalam sejarah.</span>
          </div>

          <Link
            href="/cerita"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-amber-300 px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <span>Baca Kisah Lainnya</span>
          </Link>
        </footer>
      </article>
    </div>
  );
}