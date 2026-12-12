import { createClient } from '@/lib/supabase/server';
import QuestBoardList from '@/components/QuestBoardList';
import type { Quest } from '@/types/database';
import { Swords, ScrollText } from 'lucide-react';

export default async function QuestBoardPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('quests')
    .select('*')
    .order('created_at', { ascending: false });

  const quests = (data as Quest[]) || [];

  return (
    <div className="space-y-8">
      {/* Header Halaman Quest Board */}
      <section className="rounded-3xl border-2 border-zinc-900 bg-rose-50 p-6 shadow-[6px_6px_0px_0px_#18181b] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-rose-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
            <Swords className="h-3.5 w-3.5" />
            <span>Papan Misi & Side Quest</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-bold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
            <ScrollText className="h-3.5 w-3.5 text-rose-600" />
            <span>{quests.length} Quest Dipajang</span>
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Quest Board —{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            Butuh Jasa & Info Loker
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Papan pengumuman ketika saya sedang mencari rekan kolaborasi, jasa sat-set, atau
          membagikan info lowongan kerja yang valid. Cek statusnya—kalau masih dibuka,
          langsung ambil misinya dan gas hubungi!
        </p>
      </section>

      {/* Daftar Misi / Quest */}
      <QuestBoardList quests={quests} />
    </div>
  );
}