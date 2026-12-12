'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Post, PostCategory } from '@/types/database';
import { ArrowLeft, Pencil, Trash2, Eye, EyeOff, Plus } from 'lucide-react';

const CATEGORY_OPTIONS: { value: PostCategory; label: string }[] = [
  { value: 'kejadian', label: 'Kejadian' },
  { value: 'mukjizat', label: 'Mukjizat' },
  { value: 'mistis', label: 'Mistis' },
  { value: 'mimpi', label: 'Mimpi' },
  { value: 'refleksi', label: 'Refleksi' },
];

function generateSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminCeritaPage() {
  const supabase = createClient();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // State Form
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<PostCategory>('kejadian');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  async function fetchPosts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPosts(data as Post[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategory('kejadian');
    setExcerpt('');
    setContent('');
    setIsPublished(true);
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!editingId) {
      setSlug(generateSlug(val));
    }
  }

  function handleEdit(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setExcerpt(post.excerpt || '');
    setContent(post.content);
    setIsPublished(post.is_published);
    setFeedbackMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedbackMsg(null);

    const cleanSlug = generateSlug(slug || title);
    const payload = {
      title: title.trim(),
      slug: cleanSlug,
      category,
      excerpt: excerpt.trim() || null,
      content: content.trim(),
      is_published: isPublished,
      published_at: isPublished ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase
        .from('posts')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        setFeedbackMsg({ type: 'err', text: `Gagal memperbarui: ${error.message}` });
      } else {
        setFeedbackMsg({ type: 'ok', text: 'Cerita berhasil diperbarui.' });
        resetForm();
        fetchPosts();
      }
    } else {
      const { error } = await supabase.from('posts').insert([payload]);

      if (error) {
        setFeedbackMsg({ type: 'err', text: `Gagal menyimpan: ${error.message}` });
      } else {
        setFeedbackMsg({ type: 'ok', text: 'Cerita baru berhasil disimpan.' });
        resetForm();
        fetchPosts();
      }
    }

    setSaving(false);
  }

  async function handleTogglePublish(post: Post) {
    const nextState = !post.is_published;
    const { error } = await supabase
      .from('posts')
      .update({
        is_published: nextState,
        published_at: nextState ? post.published_at || new Date().toISOString() : null,
      })
      .eq('id', post.id);

    if (!error) {
      fetchPosts();
    }
  }

  async function handleDelete(id: string, postTitle: string) {
    if (!confirm(`Yakin ingin menghapus cerita "${postTitle}"?`)) return;
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (!error) {
      if (editingId === id) resetForm();
      fetchPosts();
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-zinc-900">
            Kelola Cerita, Mukjizat, Mistis & Mimpi
          </h1>
        </div>
      </div>

      {/* Form Tulis / Edit Cerita */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Cerita' : 'Tulis Cerita Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Buat Cerita Baru
            </button>
          )}
        </div>

        {feedbackMsg && (
          <div
            className={`rounded-lg p-3 text-sm font-medium ${
              feedbackMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {feedbackMsg.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Judul Cerita</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Contoh: Mimpi Bertemu Kakek Sebelum Kabar Itu Datang"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PostCategory)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Slug URL <span className="font-normal text-zinc-400">(otomatis dari judul)</span>
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Ringkasan Singkat <span className="font-normal text-zinc-400">(opsional, tampil di kartu daftar)</span>
          </label>
          <input
            type="text"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Satu atau dua kalimat pembuka yang menarik rasa ingin tahu..."
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">Isi Cerita</label>
          <textarea
            required
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan cerita lengkapnya di sini. Tekan Enter dua kali untuk membuat paragraf baru..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
            />
            Langsung terbitkan ke publik
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Cerita'}
          </button>
        </div>
      </form>

      {/* Daftar Cerita yang Sudah Dibuat */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Daftar Tulisan ({posts.length})
        </h2>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat daftar cerita...</p>
        ) : posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            Belum ada cerita yang ditulis. Mulai tulis cerita pertama Anda di form atas.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700">
                      {post.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        post.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {post.is_published ? 'Terbit' : 'Draf'}
                    </span>
                  </div>
                  <h3 className="font-semibold text-zinc-900">{post.title}</h3>
                  <p className="text-xs text-zinc-400">/cerita/{post.slug}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(post)}
                    title={post.is_published ? 'Sembunyikan (Jadikan Draf)' : 'Terbitkan'}
                    className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50"
                  >
                    {post.is_published ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(post)}
                    title="Edit Cerita"
                    className="rounded-lg border border-zinc-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id, post.title)}
                    title="Hapus Cerita"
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