'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { FeedbackType, Idea, IdeaFeedback, IdeaStage } from '@/types/database';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  CheckCircle2,
  XCircle,
  MessageSquarePlus,
  Sparkles,
} from 'lucide-react';

interface FeedbackWithIdea extends IdeaFeedback {
  ideas: { title: string } | null;
}

const STAGE_OPTIONS: { value: IdeaStage; label: string }[] = [
  { value: 'mentah', label: 'Ide Mentah' },
  { value: 'butuh_masukan', label: 'Butuh Masukan' },
  { value: 'siap_eksekusi', label: 'Siap Eksekusi' },
];

export default function AdminIdePage() {
  const supabase = createClient();

  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackWithIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // State Form Ide
  const [title, setTitle] = useState('');
  const [stage, setStage] = useState<IdeaStage>('butuh_masukan');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');

  async function fetchAllData() {
    setLoading(true);

    const [ideasRes, feedbacksRes] = await Promise.all([
      supabase.from('ideas').select('*').order('created_at', { ascending: false }),
      supabase
        .from('idea_feedbacks')
        .select('*, ideas(title)')
        .order('created_at', { ascending: false }),
    ]);

    if (!ideasRes.error && ideasRes.data) {
      setIdeas(ideasRes.data as Idea[]);
    }
    if (!feedbacksRes.error && feedbacksRes.data) {
      setFeedbacks(feedbacksRes.data as FeedbackWithIdea[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setStage('butuh_masukan');
    setProblemStatement('');
    setProposedSolution('');
  }

  function handleEdit(idea: Idea) {
    setEditingId(idea.id);
    setTitle(idea.title);
    setStage(idea.stage);
    setProblemStatement(idea.problem_statement);
    setProposedSolution(idea.proposed_solution);
    setStatusMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmitIdea(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      title: title.trim(),
      stage,
      problem_statement: problemStatement.trim(),
      proposed_solution: proposedSolution.trim(),
    };

    if (editingId) {
      const { error } = await supabase
        .from('ideas')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        setStatusMsg({ type: 'err', text: `Gagal memperbarui ide: ${error.message}` });
      } else {
        setStatusMsg({ type: 'ok', text: 'Ide berhasil diperbarui.' });
        resetForm();
        fetchAllData();
      }
    } else {
      const { error } = await supabase.from('ideas').insert([payload]);

      if (error) {
        setStatusMsg({ type: 'err', text: `Gagal menyimpan ide: ${error.message}` });
      } else {
        setStatusMsg({ type: 'ok', text: 'Ide baru berhasil dipublikasikan.' });
        resetForm();
        fetchAllData();
      }
    }

    setSaving(false);
  }

  async function handleDeleteIdea(id: string, ideaTitle: string) {
    if (!confirm(`Hapus ide "${ideaTitle}" beserta seluruh kritik & sarannya?`)) return;
    const { error } = await supabase.from('ideas').delete().eq('id', id);
    if (!error) {
      if (editingId === id) resetForm();
      fetchAllData();
    }
  }

  async function handleToggleApproveFeedback(fb: FeedbackWithIdea) {
    const { error } = await supabase
      .from('idea_feedbacks')
      .update({ is_approved: !fb.is_approved })
      .eq('id', fb.id);

    if (!error) {
      fetchAllData();
    }
  }

  async function handleDeleteFeedback(id: string) {
    if (!confirm('Hapus masukan ini secara permanen?')) return;
    const { error } = await supabase.from('idea_feedbacks').delete().eq('id', id);
    if (!error) {
      fetchAllData();
    }
  }

  const pendingFeedbacks = feedbacks.filter((fb) => !fb.is_approved);
  const approvedFeedbacks = feedbacks.filter((fb) => fb.is_approved);

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-zinc-900">
          Kelola Kumpulan Ide & Moderasi Masukan
        </h1>
      </div>

      {/* BAGIAN 1: ANTREAN MODERASI KRITIK & SARAN */}
      <section className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-zinc-900">
              Menunggu Persetujuan ({pendingFeedbacks.length})
            </h2>
          </div>
          <span className="text-xs text-zinc-500">
            Total masukan disetujui: {approvedFeedbacks.length}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat masukan...</p>
        ) : pendingFeedbacks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-amber-200 bg-white/70 p-4 text-sm text-zinc-500">
            Tidak ada kritik atau saran baru yang menunggu moderasi.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingFeedbacks.map((fb) => (
              <div
                key={fb.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold uppercase ${
                        fb.feedback_type === 'kritik'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {fb.feedback_type}
                    </span>
                    <span className="font-semibold text-zinc-800">{fb.sender_name}</span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-zinc-500">
                      Untuk ide: <strong>{fb.ideas?.title || 'Ide terhapus'}</strong>
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-700">{fb.message}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleApproveFeedback(fb)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFeedback(fb.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* BAGIAN 2: FORM TAMBAH / EDIT IDE */}
      <form
        onSubmit={handleSubmitIdea}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Ide' : 'Posting Ide Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Buat Ide Baru
            </button>
          )}
        </div>

        {statusMsg && (
          <div
            className={`rounded-lg p-3 text-sm font-medium ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Judul Ide</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Aplikasi Patungan Ongkir Barang Antar Kota"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Tahapan Ide</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as IdeaStage)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Masalah yang Ingin Diselesaikan (Problem Statement)
          </label>
          <textarea
            required
            rows={3}
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="Jelaskan keresahan, celah pasar, atau masalah nyata yang melatarbelakangi ide ini..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Konsep Solusi yang Direncanakan (Proposed Solution)
          </label>
          <textarea
            required
            rows={4}
            value={proposedSolution}
            onChange={(e) => setProposedSolution(e.target.value)}
            placeholder="Gambaran cara kerja solusi, fitur utama, atau model bisnis awal yang ingin diuji..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Publikasikan Ide'}
          </button>
        </div>
      </form>

      {/* BAGIAN 3: DAFTAR IDE & MASUKAN YANG SUDAH TAYANG */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900">
          Daftar Ide ({ideas.length})
        </h2>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat daftar ide...</p>
        ) : ideas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            Belum ada ide yang ditulis.
          </div>
        ) : (
          <div className="space-y-4">
            {ideas.map((idea) => {
              const ideaApprovedList = approvedFeedbacks.filter(
                (fb) => fb.idea_id === idea.id
              );

              return (
                <div
                  key={idea.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        <Sparkles className="h-3 w-3" />
                        {STAGE_OPTIONS.find((s) => s.value === idea.stage)?.label}
                      </span>
                      <h3 className="text-base font-bold text-zinc-900">{idea.title}</h3>
                      <p className="text-xs text-zinc-500">
                        {ideaApprovedList.length} masukan tampil di publik
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(idea)}
                        title="Edit Ide"
                        className="rounded-lg border border-zinc-200 p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteIdea(idea.id, idea.title)}
                        title="Hapus Ide"
                        className="rounded-lg border border-zinc-200 p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Daftar komentar yang sudah disetujui (bisa disembunyikan/dihapus sewaktu-waktu) */}
                  {ideaApprovedList.length > 0 && (
                    <div className="space-y-2 border-t border-zinc-100 pt-3">
                      <p className="text-xs font-semibold text-zinc-500">
                        Masukan Terpublikasi:
                      </p>
                      {ideaApprovedList.map((fb) => (
                        <div
                          key={fb.id}
                          className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2 text-xs"
                        >
                          <div>
                            <span
                              className={`mr-2 font-bold uppercase ${
                                fb.feedback_type === 'kritik'
                                  ? 'text-rose-600'
                                  : 'text-emerald-600'
                              }`}
                            >
                              [{fb.feedback_type}]
                            </span>
                            <strong className="text-zinc-800">{fb.sender_name}:</strong>{' '}
                            <span className="text-zinc-600">{fb.message}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleApproveFeedback(fb)}
                              title="Sembunyikan"
                              className="rounded p-1 text-zinc-500 hover:bg-zinc-200"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFeedback(fb.id)}
                              title="Hapus"
                              className="rounded p-1 text-red-500 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}