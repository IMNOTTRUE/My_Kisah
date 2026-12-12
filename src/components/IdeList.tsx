'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { FeedbackType, Idea, IdeaFeedback, IdeaStage } from '@/types/database';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Wrench,
  Calendar,
  FlaskConical,
  X,
} from 'lucide-react';

export interface IdeaWithFeedbacks extends Idea {
  idea_feedbacks: IdeaFeedback[];
}

const STAGE_META: Record<IdeaStage, { label: string; badgeClass: string }> = {
  mentah: {
    label: 'Ide Mentah',
    badgeClass: 'bg-zinc-200 text-zinc-900',
  },
  butuh_masukan: {
    label: 'Butuh Masukan & Roasting',
    badgeClass: 'bg-amber-300 text-zinc-900',
  },
  siap_eksekusi: {
    label: 'Siap Eksekusi',
    badgeClass: 'bg-emerald-300 text-zinc-900',
  },
};

export default function IdeList({ ideas }: { ideas: IdeaWithFeedbacks[] }) {
  const supabase = createClient();

  const [stageFilter, setStageFilter] = useState<'all' | IdeaStage>('all');
  const [openFormIdeaId, setOpenFormIdeaId] = useState<string | null>(null);

  // State Form Kritik/Saran Publik
  const [senderName, setSenderName] = useState('');
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('saran');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedIdeaIds, setSubmittedIdeaIds] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredIdeas =
    stageFilter === 'all'
      ? ideas
      : ideas.filter((idea) => idea.stage === stageFilter);

  function handleOpenForm(ideaId: string) {
    if (openFormIdeaId === ideaId) {
      setOpenFormIdeaId(null);
      return;
    }
    setOpenFormIdeaId(ideaId);
    setSenderName('');
    setFeedbackType('saran');
    setMessage('');
    setErrorMsg(null);
  }

  async function handleSubmitFeedback(e: React.FormEvent, ideaId: string) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    // Jangan gunakan .select() setelah insert karena role anon hanya punya izin SELECT untuk baris is_approved = true
    const { error } = await supabase.from('idea_feedbacks').insert([
      {
        idea_id: ideaId,
        sender_name: senderName.trim(),
        feedback_type: feedbackType,
        message: message.trim(),
        is_approved: false,
      },
    ]);

    if (error) {
      setErrorMsg(`Gagal mengirim masukan: ${error.message}`);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    setOpenFormIdeaId(null);
    setSenderName('');
    setMessage('');
    setSubmittedIdeaIds((prev) => ({ ...prev, [ideaId]: true }));
  }

  return (
    <div className="space-y-6">
      {/* Bar Filter Tahapan Ide */}
      <div className="flex flex-wrap gap-2.5 rounded-2xl border-2 border-zinc-900 bg-white p-3.5 shadow-[4px_4px_0px_0px_#18181b]">
        {(
          [
            { key: 'all', label: 'Semua Ide' },
            { key: 'butuh_masukan', label: 'Butuh Masukan' },
            { key: 'mentah', label: 'Ide Mentah' },
            { key: 'siap_eksekusi', label: 'Siap Eksekusi' },
          ] as const
        ).map((tab) => {
          const active = stageFilter === tab.key;
          const count =
            tab.key === 'all'
              ? ideas.length
              : ideas.filter((item) => item.stage === tab.key).length;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStageFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 sm:text-sm ${
                active
                  ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-violet-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-violet-100 hover:text-zinc-900'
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

      {/* Daftar Kartu Ide */}
      {filteredIdeas.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-zinc-900 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-violet-200 shadow-[3px_3px_0px_0px_#18181b]">
            <FlaskConical className="h-6 w-6 text-zinc-900" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-extrabold text-zinc-900">
              Meja eksperimen di tahap ini masih kosong
            </p>
            <p className="text-sm text-zinc-600">
              Belum ada ide gila yang masuk ke kategori ini. Cek tahap lainnya dulu ya!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-7">
          {filteredIdeas.map((idea) => {
            const meta = STAGE_META[idea.stage] || {
              label: idea.stage,
              badgeClass: 'bg-violet-300 text-zinc-900',
            };
            const approvedFeedbacks = (idea.idea_feedbacks || []).filter(
              (fb) => fb.is_approved
            );
            const isFormOpen = openFormIdeaId === idea.id;
            const justSubmitted = submittedIdeaIds[idea.id];

            return (
              <article
                key={idea.id}
                className="space-y-6 rounded-3xl border-2 border-zinc-900 bg-white p-6 shadow-[5px_5px_0px_0px_#18181b] sm:p-7"
              >
                {/* Header Kartu */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span
                      className={`rounded-full border-2 border-zinc-900 px-3.5 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/20 bg-zinc-100 px-3 py-0.5 text-zinc-700">
                      <Calendar className="h-3.5 w-3.5 text-violet-600" />
                      <span>
                        {new Date(idea.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                  </div>

                  <h2 className="text-xl font-black leading-snug text-zinc-900 sm:text-2xl">
                    {idea.title}
                  </h2>
                </div>

                {/* Masalah & Solusi */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 rounded-2xl border-2 border-zinc-900 bg-rose-50 p-4 shadow-[3px_3px_0px_0px_#18181b]">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900 bg-rose-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-900">
                      <AlertCircle className="h-3.5 w-3.5 text-rose-700" />
                      <span>Masalah / Keresahan</span>
                    </div>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800">
                      {idea.problem_statement}
                    </p>
                  </div>

                  <div className="space-y-2 rounded-2xl border-2 border-zinc-900 bg-violet-50 p-4 shadow-[3px_3px_0px_0px_#18181b]">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900 bg-violet-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-900">
                      <Wrench className="h-3.5 w-3.5 text-violet-700" />
                      <span>Konsep Solusi Awal</span>
                    </div>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800">
                      {idea.proposed_solution}
                    </p>
                  </div>
                </div>

                {/* Notifikasi Sukses Setelah Mengirim Masukan */}
                {justSubmitted && (
                  <div className="flex items-center gap-2.5 rounded-2xl border-2 border-zinc-900 bg-emerald-200 px-4 py-3 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-800" />
                    <span>
                      Mantap! Kritik/saran Anda sudah masuk antrean moderasi dan bakal
                      tampil setelah dicek.
                    </span>
                  </div>
                )}

                {/* Daftar Kritik & Saran yang Sudah Disetujui */}
                <div className="space-y-4 border-t-2 border-dashed border-zinc-300 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-zinc-900">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-zinc-900 bg-amber-300">
                        <MessageSquare className="h-3.5 w-3.5 text-zinc-900" />
                      </span>
                      <span>Kritik & Saran ({approvedFeedbacks.length})</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenForm(idea.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 px-3.5 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                        isFormOpen
                          ? 'bg-zinc-200 hover:bg-zinc-300'
                          : 'bg-violet-300 hover:bg-violet-400'
                      }`}
                    >
                      {isFormOpen ? (
                        <>
                          <X className="h-3.5 w-3.5" />
                          <span>Tutup Form</span>
                        </>
                      ) : (
                        <>
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>Beri Kritik / Saran</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Form Kirim Kritik/Saran */}
                  {isFormOpen && (
                    <form
                      onSubmit={(e) => handleSubmitFeedback(e, idea.id)}
                      className="space-y-4 rounded-2xl border-2 border-zinc-900 bg-amber-50 p-4 shadow-[3px_3px_0px_0px_#18181b] sm:p-5"
                    >
                      {errorMsg && (
                        <div className="rounded-xl border-2 border-zinc-900 bg-rose-200 p-3 text-xs font-extrabold text-zinc-900">
                          {errorMsg}
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                            Nama atau Inisial
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={60}
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Contoh: Dimas / Netizen Budiman"
                            className="mt-1.5 w-full rounded-xl border-2 border-zinc-900 bg-white px-3.5 py-2 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:shadow-[2px_2px_0px_0px_#18181b] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                            Jenis Masukan
                          </label>
                          <div className="mt-1.5 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setFeedbackType('saran')}
                              className={`rounded-xl border-2 py-2 text-xs font-extrabold transition-all ${
                                feedbackType === 'saran'
                                  ? 'border-zinc-900 bg-emerald-300 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]'
                                  : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-900 hover:text-zinc-900'
                              }`}
                            >
                              Saran / Ide Tambahan
                            </button>
                            <button
                              type="button"
                              onClick={() => setFeedbackType('kritik')}
                              className={`rounded-xl border-2 py-2 text-xs font-extrabold transition-all ${
                                feedbackType === 'kritik'
                                  ? 'border-zinc-900 bg-rose-300 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]'
                                  : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-900 hover:text-zinc-900'
                              }`}
                            >
                              Kritik / Celah Ide
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                          Pesan Kritik atau Saran
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Tuliskan sudut pandang, potensi kendala, atau usulan fitur liar biar ide ini makin matang..."
                          className="mt-1.5 w-full rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:shadow-[2px_2px_0px_0px_#18181b] focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>{submitting ? 'Mengirim...' : 'Kirim Masukan'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List Masukan */}
                  {approvedFeedbacks.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-3 text-xs font-medium text-zinc-500">
                      Belum ada masukan yang tampil. Jadilah yang pertama membedah ide ini!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {approvedFeedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className="rounded-2xl border-2 border-zinc-900 bg-zinc-50 p-4 text-sm shadow-[2px_2px_0px_0px_#18181b]"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`rounded-full border border-zinc-900 px-2.5 py-0.5 font-extrabold capitalize ${
                                fb.feedback_type === 'kritik'
                                  ? 'bg-rose-300 text-zinc-900'
                                  : 'bg-emerald-300 text-zinc-900'
                              }`}
                            >
                              {fb.feedback_type}
                            </span>
                            <span className="font-extrabold text-zinc-900">
                              {fb.sender_name}
                            </span>
                          </div>
                          <p className="mt-2 leading-relaxed text-zinc-700">
                            {fb.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}