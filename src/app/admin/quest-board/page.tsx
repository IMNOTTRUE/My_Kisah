'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Quest, QuestStatus, QuestType } from '@/types/database';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  Flame,
  Calendar,
  Upload,
  Briefcase,
  Wrench,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function AdminQuestBoardPage() {
  const supabase = createClient();

  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // State Form
  const [title, setTitle] = useState('');
  const [questType, setQuestType] = useState<QuestType>('butuh_jasa');
  const [description, setDescription] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<QuestStatus>('open');
  const [contactInfo, setContactInfo] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  async function fetchQuests() {
    setLoading(true);
    const { data, error } = await supabase
      .from('quests')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setQuests(data as Quest[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchQuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setQuestType('butuh_jasa');
    setDescription('');
    setIsUrgent(false);
    setDeadline('');
    setStatus('open');
    setContactInfo('');
    setExistingImageUrl(null);
    setImageFile(null);
  }

  function handleEdit(item: Quest) {
    setEditingId(item.id);
    setTitle(item.title);
    setQuestType(item.quest_type);
    setDescription(item.description);
    setIsUrgent(item.is_urgent);
    setDeadline(item.deadline || '');
    setStatus(item.status);
    setContactInfo(item.contact_info || '');
    setExistingImageUrl(item.image_url);
    setImageFile(null);
    setStatusMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadQuestImage(file: File): Promise<string | null> {
    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `quests/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      let finalImageUrl = existingImageUrl;

      if (imageFile) {
        if (imageFile.size > 2 * 1024 * 1024) {
          throw new Error('Ukuran foto maksimal 2 MB agar hemat kuota storage.');
        }
        finalImageUrl = await uploadQuestImage(imageFile);
      }

      const payload = {
        title: title.trim(),
        quest_type: questType,
        description: description.trim(),
        image_url: finalImageUrl,
        is_urgent: isUrgent,
        deadline: deadline || null,
        status,
        contact_info: contactInfo.trim() || null,
      };

      if (editingId) {
        const { error } = await supabase
          .from('quests')
          .update(payload)
          .eq('id', editingId);

        if (error) throw new Error(error.message);
        setStatusMsg({ type: 'ok', text: 'Quest berhasil diperbarui.' });
      } else {
        const { error } = await supabase.from('quests').insert([payload]);

        if (error) throw new Error(error.message);
        setStatusMsg({ type: 'ok', text: 'Quest baru berhasil dipublikasikan.' });
      }

      resetForm();
      fetchQuests();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.';
      setStatusMsg({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(item: Quest) {
    const nextStatus: QuestStatus = item.status === 'open' ? 'closed' : 'open';
    const { error } = await supabase
      .from('quests')
      .update({ status: nextStatus })
      .eq('id', item.id);

    if (!error) {
      fetchQuests();
    }
  }

  async function handleDelete(item: Quest) {
    if (!confirm(`Hapus quest "${item.title}" secara permanen?`)) return;

    const { error } = await supabase.from('quests').delete().eq('id', item.id);
    if (!error) {
      if (item.image_url && item.image_url.includes('/product-images/')) {
        const filePath = item.image_url.split('/product-images/')[1];
        if (filePath) {
          await supabase.storage.from('product-images').remove([filePath]);
        }
      }
      if (editingId === item.id) resetForm();
      fetchQuests();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-zinc-900">
          Kelola Quest Board (Butuh Jasa & Info Loker)
        </h1>
      </div>

      {/* Form Tambah / Edit Quest */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Quest' : 'Buat Quest Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Buat Quest Baru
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
            <label className="block text-sm font-medium text-zinc-700">
              Judul Kebutuhan / Lowongan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Dicari Jasa Desain UI / Loker Admin Operasional"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Kategori Quest</label>
            <select
              value={questType}
              onChange={(e) => setQuestType(e.target.value as QuestType)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="butuh_jasa">Butuh Jasa / Bantuan</option>
              <option value="info_loker">Info Lowongan Kerja</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Batas Waktu <span className="font-normal text-zinc-400">(opsional)</span>
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Status Quest</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as QuestStatus)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="open">Open (Masih Dibuka)</option>
              <option value="closed">Closed (Sudah Terpenuhi)</option>
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-rose-200 bg-rose-50/60 px-3.5 py-2 text-sm font-medium text-rose-800">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
              />
              <Flame className="h-4 w-4 text-rose-600" />
              <span>Tandai Urgent</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Deskripsi Kebutuhan / Kualifikasi
          </label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan detail jasa yang dibutuhkan, spesifikasi pekerjaan, lokasi, estimasi fee/gaji, atau syarat pelamar..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Foto / Poster Pendukung{' '}
              <span className="font-normal text-zinc-400">(opsional, maks. 2 MB)</span>
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100">
                <Upload className="h-4 w-4 text-zinc-500" />
                <span>{imageFile ? imageFile.name : 'Pilih File Gambar'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              {existingImageUrl && !imageFile && (
                <span className="text-xs text-emerald-600">Foto tersimpan</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Link / Kontak Khusus{' '}
              <span className="font-normal text-zinc-400">
                (opsional, kosongkan jika langsung ke IG/Email Anda)
              </span>
            </label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Contoh: https://forms.gle/... atau email HRD"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Publikasikan Quest'}
          </button>
        </div>
      </form>

      {/* Daftar Quest */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Daftar Quest ({quests.length})
        </h2>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat daftar quest...</p>
        ) : quests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            Belum ada quest yang dibuat.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {quests.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.quest_type === 'info_loker'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {item.quest_type === 'info_loker' ? (
                        <>
                          <Briefcase className="h-3 w-3" /> Info Loker
                        </>
                      ) : (
                        <>
                          <Wrench className="h-3 w-3" /> Butuh Jasa
                        </>
                      )}
                    </span>

                    {item.is_urgent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                        <Flame className="h-3 w-3" /> URGENT
                      </span>
                    )}

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.status === 'open'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {item.status === 'open' ? 'Open' : 'Closed'}
                    </span>

                    {item.deadline && (
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <Calendar className="h-3 w-3" /> Batas:{' '}
                        {new Date(item.deadline).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-zinc-900">{item.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    title={
                      item.status === 'open'
                        ? 'Tandai Sudah Terpenuhi (Closed)'
                        : 'Buka Kembali (Open)'
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    {item.status === 'open' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Tutup
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5 text-amber-600" /> Buka Lagi
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    title="Edit"
                    className="rounded-lg border border-zinc-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Hapus"
                    className="rounded-lg border border-zinc-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}