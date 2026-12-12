'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Project, ProjectStatus, ProjectType } from '@/types/database';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  Building2,
  User,
  Lock,
} from 'lucide-react';

function generateSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminProjekPage() {
  const supabase = createClient();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // State Form
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('personal');
  const [status, setStatus] = useState<ProjectStatus>('on_progress');
  const [progressPercentage, setProgressPercentage] = useState<number>(20);
  const [clientOrCompany, setClientOrCompany] = useState('');
  const [isConfidential, setIsConfidential] = useState(false);
  const [latestUpdate, setLatestUpdate] = useState('');
  const [techStackInput, setTechStackInput] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  async function fetchProjects() {
    setLoading(true);
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setProjects(data as Project[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setContent('');
    setProjectType('personal');
    setStatus('on_progress');
    setProgressPercentage(20);
    setClientOrCompany('');
    setIsConfidential(false);
    setLatestUpdate('');
    setTechStackInput('');
    setRepoUrl('');
    setDemoUrl('');
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!editingId) {
      setSlug(generateSlug(val));
    }
  }

  function handleStatusChange(nextStatus: ProjectStatus) {
    setStatus(nextStatus);
    if (nextStatus === 'completed') {
      setProgressPercentage(100);
    } else if (progressPercentage === 100) {
      setProgressPercentage(50);
    }
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setTitle(project.title);
    setSlug(project.slug);
    setDescription(project.description);
    setContent(project.content || '');
    setProjectType(project.project_type);
    setStatus(project.status);
    setProgressPercentage(project.progress_percentage);
    setClientOrCompany(project.client_or_company || '');
    setIsConfidential(project.is_confidential);
    setLatestUpdate(project.latest_update || '');
    setTechStackInput((project.tech_stack || []).join(', '));
    setRepoUrl(project.repo_url || '');
    setDemoUrl(project.demo_url || '');
    setFeedbackMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedbackMsg(null);

    const parsedTechStack = techStackInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      slug: generateSlug(slug || title),
      description: description.trim(),
      content: content.trim() || null,
      project_type: projectType,
      status,
      progress_percentage: status === 'completed' ? 100 : Number(progressPercentage),
      client_or_company:
        projectType === 'company' ? clientOrCompany.trim() || null : null,
      is_confidential: isConfidential,
      latest_update: latestUpdate.trim() || null,
      tech_stack: parsedTechStack,
      repo_url: repoUrl.trim() || null,
      demo_url: demoUrl.trim() || null,
      updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        setFeedbackMsg({ type: 'err', text: `Gagal memperbarui: ${error.message}` });
      } else {
        setFeedbackMsg({ type: 'ok', text: 'Data projek berhasil diperbarui.' });
        resetForm();
        fetchProjects();
      }
    } else {
      const { error } = await supabase.from('projects').insert([payload]);

      if (error) {
        setFeedbackMsg({ type: 'err', text: `Gagal menyimpan: ${error.message}` });
      } else {
        setFeedbackMsg({ type: 'ok', text: 'Projek baru berhasil ditambahkan.' });
        resetForm();
        fetchProjects();
      }
    }

    setSaving(false);
  }

  async function handleDelete(id: string, projectTitle: string) {
    if (!confirm(`Yakin ingin menghapus projek "${projectTitle}"?`)) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (!error) {
      if (editingId === id) resetForm();
      fetchProjects();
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
          Kelola Projek Pribadi & Company
        </h1>
      </div>

      {/* Form Tambah / Edit Projek */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Projek' : 'Tambah Projek Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Buat Projek Baru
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
            <label className="block text-sm font-medium text-zinc-700">Nama Projek</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Contoh: Sistem Manajemen Inventaris Gudang"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Slug URL</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Tipe Projek</label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value as ProjectType)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="personal">Proyek Pribadi</option>
              <option value="company">Proyek Company / Klien</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Status Pengerjaan</label>
            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="on_progress">On Progress (Sedang Berjalan)</option>
              <option value="completed">Selesai (Completed)</option>
            </select>
          </div>
        </div>

        {/* Input Khusus Company */}
        {projectType === 'company' && (
          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div>
              <label className="block text-sm font-medium text-zinc-800">
                Nama Perusahaan / Klien{' '}
                <span className="font-normal text-zinc-500">(opsional)</span>
              </label>
              <input
                type="text"
                value={clientOrCompany}
                onChange={(e) => setClientOrCompany(e.target.value)}
                placeholder="Contoh: PT Maju Bersama atau Proyek Internal Kantor"
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={isConfidential}
                onChange={(e) => setIsConfidential(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                Proyek Rahasia / NDA (Sembunyikan tombol Source Code & Demo di halaman publik)
              </span>
            </label>
          </div>
        )}

        {/* Slider Progres jika masih On Progress */}
        {status === 'on_progress' && (
          <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-800">
                Persentase Progres Saat Ini
              </label>
              <span className="rounded-md bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {progressPercentage}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={99}
              value={progressPercentage}
              onChange={(e) => setProgressPercentage(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div>
              <label className="block text-sm font-medium text-zinc-800">
                Catatan Pembaruan Terakhir{' '}
                <span className="font-normal text-zinc-500">(tampil di kartu publik)</span>
              </label>
              <input
                type="text"
                value={latestUpdate}
                onChange={(e) => setLatestUpdate(e.target.value)}
                placeholder="Contoh: Selesai integrasi autentikasi dan API laporan bulanan"
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Ringkasan Singkat{' '}
            <span className="font-normal text-zinc-400">(tampil di kartu daftar projek)</span>
          </label>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="1–2 kalimat inti mengenai fungsi utama projek ini..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Penjelasan Lengkap / Studi Kasus{' '}
            <span className="font-normal text-zinc-400">
              (opsional, tampil saat pengunjung membuka detail projek)
            </span>
          </label>
          <textarea
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Tuliskan penjelasan mendalam di sini. Misalnya:\n\nLatar Belakang & Masalah:\nSistem pencatatan sebelumnya masih manual...\n\nSolusi & Fitur Utama:\nMembangun dashboard real-time dengan hak akses bertingkat...\n\nPeran & Tantangan Teknis:\nMerancang struktur database dan optimasi query...`}
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Tech Stack{' '}
            <span className="font-normal text-zinc-400">(pisahkan dengan koma)</span>
          </label>
          <input
            type="text"
            value={techStackInput}
            onChange={(e) => setTechStackInput(e.target.value)}
            placeholder="Next.js, TypeScript, Laravel, MySQL, Tailwind CSS"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              URL Repository <span className="font-normal text-zinc-400">(opsional)</span>
            </label>
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              URL Live Demo <span className="font-normal text-zinc-400">(opsional)</span>
            </label>
            <input
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://aplikasi-anda.vercel.app"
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
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Projek'}
          </button>
        </div>
      </form>

      {/* Daftar Projek */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Daftar Projek ({projects.length})
        </h2>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat daftar projek...</p>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            Belum ada projek yang ditambahkan.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        project.project_type === 'company'
                          ? 'bg-purple-50 text-purple-700'
                          : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      {project.project_type === 'company' ? (
                        <>
                          <Building2 className="h-3 w-3" /> Company
                        </>
                      ) : (
                        <>
                          <User className="h-3 w-3" /> Pribadi
                        </>
                      )}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        project.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {project.status === 'completed'
                        ? 'Selesai (100%)'
                        : `On Progress (${project.progress_percentage}%)`}
                    </span>

                    {project.is_confidential && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
                        <Lock className="h-3 w-3" /> NDA
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-zinc-900">{project.title}</h3>
                  {project.client_or_company && (
                    <p className="text-xs text-zinc-500">
                      Klien/Perusahaan: {project.client_or_company}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(project)}
                    title="Edit Projek"
                    className="rounded-lg border border-zinc-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project.id, project.title)}
                    title="Hapus Projek"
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