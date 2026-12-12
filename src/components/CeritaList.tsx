'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Post, PostCategory } from '@/types/database';
import { Clock, Calendar, ArrowUpRight, BookOpen } from 'lucide-react';

const TABS: { key: 'all' | PostCategory; label: string }[] = [
  { key: 'all', label: 'Semua Kisah' },
  { key: 'kejadian', label: 'Kejadian' },
  { key: 'mukjizat', label: 'Mukjizat' },
  { key: 'mistis', label: 'Mistis' },
  { key: 'mimpi', label: 'Mimpi' },
  { key: 'refleksi', label: 'Refleksi' },
];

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

function estimateReadingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default function CeritaList({ posts }: { posts: Post[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | PostCategory>('all');

  const filteredPosts =
    selectedCategory === 'all'
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Bar Filter Kategori */}
      <div className="flex flex-wrap gap-2.5 rounded-2xl border-2 border-zinc-900 bg-white p-3.5 shadow-[4px_4px_0px_0px_#18181b]">
        {TABS.map((tab) => {
          const active = selectedCategory === tab.key;
          const count =
            tab.key === 'all'
              ? posts.length
              : posts.filter((p) => p.category === tab.key).length;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedCategory(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 sm:text-sm ${
                active
                  ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-amber-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-amber-100 hover:text-zinc-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                  active
                    ? 'border border-zinc-900 bg-white text-zinc-900'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Daftar Kartu Cerita */}
      {filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-zinc-900 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-amber-200 shadow-[3px_3px_0px_0px_#18181b]">
            <BookOpen className="h-6 w-6 text-zinc-900" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-extrabold text-zinc-900">
              Rak cerita ini masih kosong melompong
            </p>
            <p className="text-sm text-zinc-600">
              Belum ada plot twist yang dicatat pada kategori ini. Cek kategori lain dulu ya!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-5">
          {filteredPosts.map((post) => {
            const badge = BADGE_META[post.category] || {
              label: post.category,
              className: 'bg-amber-300 text-zinc-900',
            };
            const dateStr = new Date(
              post.published_at || post.created_at
            ).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });

            return (
              <Link
                key={post.id}
                href={`/cerita/${post.slug}`}
                className="group block rounded-2xl border-2 border-zinc-900 bg-white p-6 shadow-[4px_4px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-amber-50/40 hover:shadow-[7px_7px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                {/* Deretan Badge Atas */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                  <span
                    className={`rounded-full border-2 border-zinc-900 px-3 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${badge.className}`}
                  >
                    {badge.label}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/20 bg-zinc-100 px-2.5 py-0.5 text-zinc-700">
                    <Calendar className="h-3.5 w-3.5 text-amber-600" />
                    <span>{dateStr}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/20 bg-zinc-100 px-2.5 py-0.5 text-zinc-700">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    <span>{estimateReadingTime(post.content)} mnt baca</span>
                  </span>
                </div>

                {/* Judul & Ringkasan */}
                <h2 className="mt-4 text-xl font-black leading-snug text-zinc-900 decoration-amber-400 decoration-4 underline-offset-4 group-hover:underline sm:text-2xl">
                  {post.title}
                </h2>

                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-700 sm:text-base">
                  {post.excerpt || post.content}
                </p>

                {/* Footer Kartu */}
                <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-zinc-200 pt-3.5">
                  <span className="text-xs font-bold text-zinc-500">
                    Klik buat baca kisah lengkapnya
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-amber-300 px-3 py-1 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] transition-transform group-hover:translate-x-0.5">
                    <span>Baca Kisah</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}