'use client';

import { useState } from 'react';
import type { Quest, QuestType } from '@/types/database';
import InstagramIcon from '@/components/InstagramIcon';
import {
  Flame,
  Calendar,
  Briefcase,
  Wrench,
  Mail,
  ExternalLink,
  CheckCircle2,
  Clock,
  Swords,
} from 'lucide-react';

const ADMIN_INSTAGRAM = 'gilang_bima224';
const ADMIN_EMAIL = 'bimosakti151@gmail.com';

function getDeadlineBadge(deadlineStr: string | null, isClosed: boolean) {
  if (!deadlineStr) return null;

  const [y, m, d] = deadlineStr.split('-').map(Number);
  const deadlineDate = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const formattedDate = deadlineDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (isClosed) {
    return {
      text: `Batas: ${formattedDate}`,
      subtext: 'Selesai',
      className: 'bg-zinc-200 text-zinc-600',
    };
  }

  if (diffDays < 0) {
    return {
      text: `Batas: ${formattedDate}`,
      subtext: 'Waktu habis',
      className: 'bg-zinc-200 text-zinc-600',
    };
  }

  if (diffDays === 0) {
    return {
      text: `Batas: ${formattedDate}`,
      subtext: 'Hari ini terakhir!',
      className: 'bg-rose-300 text-zinc-900',
    };
  }

  if (diffDays <= 3) {
    return {
      text: `Batas: ${formattedDate}`,
      subtext: `Sisa ${diffDays} hari lagi`,
      className: 'bg-amber-300 text-zinc-900',
    };
  }

  return {
    text: `Batas: ${formattedDate}`,
    subtext: `Sisa ${diffDays} hari`,
    className: 'bg-zinc-100 text-zinc-800',
  };
}

export default function QuestBoardList({ quests }: { quests: Quest[] }) {
  const [typeFilter, setTypeFilter] = useState<'all' | QuestType>('all');
  const [onlyUrgent, setOnlyUrgent] = useState(false);

  const filteredQuests = quests
    .filter((q) => {
      const matchType = typeFilter === 'all' || q.quest_type === typeFilter;
      const matchUrgent = !onlyUrgent || q.is_urgent;
      return matchType && matchUrgent;
    })
    .sort((a, b) => {
      // Urutkan: Open di atas Closed, lalu Urgent di atas Non-Urgent
      if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
      if (a.is_urgent !== b.is_urgent) return a.is_urgent ? -1 : 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="space-y-6">
      {/* Bar Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-zinc-900 bg-white p-3.5 shadow-[4px_4px_0px_0px_#18181b]">
        <div className="flex flex-wrap gap-2.5">
          {(
            [
              { key: 'all', label: 'Semua Quest' },
              { key: 'butuh_jasa', label: 'Butuh Jasa' },
              { key: 'info_loker', label: 'Info Lowongan' },
            ] as const
          ).map((tab) => {
            const active = typeFilter === tab.key;
            const count =
              tab.key === 'all'
                ? quests.length
                : quests.filter((q) => q.quest_type === tab.key).length;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 sm:text-sm ${
                  active
                    ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-rose-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-rose-100 hover:text-zinc-900'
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

        <button
          type="button"
          onClick={() => setOnlyUrgent((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 sm:text-sm ${
            onlyUrgent
              ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-rose-400 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
              : 'border-zinc-900 bg-white text-zinc-800 hover:bg-rose-100'
          }`}
        >
          <Flame className={`h-4 w-4 ${onlyUrgent ? 'text-zinc-900' : 'text-rose-600'}`} />
          <span>Hanya Urgent</span>
        </button>
      </div>

      {/* Grid Kartu Quest */}
      {filteredQuests.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-zinc-900 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-rose-200 shadow-[3px_3px_0px_0px_#18181b]">
            <Swords className="h-6 w-6 text-zinc-900" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-extrabold text-zinc-900">
              Papan misi sedang sepi di filter ini
            </p>
            <p className="text-sm text-zinc-600">
              Belum ada quest atau info lowongan yang cocok. Coba matikan filter Urgent atau
              cek kategori lain!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredQuests.map((quest) => {
            const isClosed = quest.status === 'closed';
            const deadlineInfo = getDeadlineBadge(quest.deadline, isClosed);
            const hasExternalLink =
              quest.contact_info && /^https?:\/\//i.test(quest.contact_info);

            const mailSubject = encodeURIComponent(`Respon Quest: ${quest.title}`);
            const mailBody = encodeURIComponent(
              `Halo Bimo,\n\nSaya tertarik menanggapi Quest "${quest.title}":\n\n- Nama: \n- Pengalaman / Portofolio singkat: \n- Kontak yang bisa dihubungi: \n\nTerima kasih.`
            );

            return (
              <article
                key={quest.id}
                className={`flex flex-col overflow-hidden rounded-3xl border-2 border-zinc-900 transition-all duration-150 ${
                  isClosed
                    ? 'bg-zinc-100/90 opacity-85 shadow-[3px_3px_0px_0px_#18181b]'
                    : quest.is_urgent
                      ? 'bg-rose-50/40 shadow-[5px_5px_0px_0px_#18181b] hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_#18181b]'
                      : 'bg-white shadow-[5px_5px_0px_0px_#18181b] hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_#18181b]'
                }`}
              >
                {/* Foto / Poster Jika Ada */}
                {quest.image_url && (
                  <div className="relative aspect-[16/9] w-full border-b-2 border-zinc-900 bg-rose-50/50">
                    <img
                      src={quest.image_url}
                      alt={quest.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                  <div className="space-y-3.5">
                    {/* Deretan Badge: Kategori, Urgent, Status */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${
                          quest.quest_type === 'info_loker'
                            ? 'bg-emerald-300 text-zinc-900'
                            : 'bg-sky-300 text-zinc-900'
                        }`}
                      >
                        {quest.quest_type === 'info_loker' ? (
                          <>
                            <Briefcase className="h-3.5 w-3.5" />
                            <span>Info Lowongan</span>
                          </>
                        ) : (
                          <>
                            <Wrench className="h-3.5 w-3.5" />
                            <span>Butuh Jasa</span>
                          </>
                        )}
                      </span>

                      {quest.is_urgent && !isClosed && (
                        <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-rose-400 px-3 py-0.5 tracking-wide text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
                          <Flame className="h-3.5 w-3.5" />
                          <span>URGENT</span>
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 px-3 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${
                          isClosed
                            ? 'bg-zinc-200 text-zinc-700'
                            : 'bg-amber-300 text-zinc-900'
                        }`}
                      >
                        {isClosed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Terpenuhi</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5" />
                            <span>Masih Dibuka</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Judul & Deskripsi */}
                    <h2 className="text-xl font-black leading-snug text-zinc-900">
                      {quest.title}
                    </h2>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                      {quest.description}
                    </p>

                    {/* Info Kontak Khusus Non-URL (Misal Email HRD) */}
                    {quest.contact_info && !hasExternalLink && (
                      <div className="rounded-2xl border-2 border-zinc-900 bg-amber-50 px-3.5 py-2.5 text-xs text-zinc-800 shadow-[2px_2px_0px_0px_#18181b]">
                        <strong className="font-extrabold text-zinc-900">
                          Kontak / Tujuan Lamaran:
                        </strong>{' '}
                        {quest.contact_info}
                      </div>
                    )}
                  </div>

                  {/* Bagian Bawah: Batas Waktu & Tombol Respon */}
                  <div className="space-y-3 border-t-2 border-dashed border-zinc-200 pt-4">
                    {deadlineInfo && (
                      <div
                        className={`inline-flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-zinc-900 px-3 py-1.5 text-xs font-extrabold shadow-[2px_2px_0px_0px_#18181b] ${deadlineInfo.className}`}
                      >
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>{deadlineInfo.text}</span>
                        <span className="opacity-50">•</span>
                        <span>{deadlineInfo.subtext}</span>
                      </div>
                    )}

                    {isClosed ? (
                      <div className="rounded-xl border-2 border-dashed border-zinc-400 bg-zinc-200/80 py-2.5 text-center text-xs font-extrabold text-zinc-600">
                        Quest ini sudah terpenuhi / ditutup
                      </div>
                    ) : hasExternalLink ? (
                      <a
                        href={quest.contact_info!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 bg-sky-300 px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-sky-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                      >
                        <span>Buka Tautan Pendaftaran</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href={`https://instagram.com/${ADMIN_INSTAGRAM}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-pink-300 px-3 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-pink-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        >
                          <InstagramIcon className="h-3.5 w-3.5" />
                          <span>DM Instagram</span>
                        </a>
                        <a
                          href={`mailto:${ADMIN_EMAIL}?subject=${mailSubject}&body=${mailBody}`}
                          className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-rose-300 px-3 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-rose-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Kirim Email</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}