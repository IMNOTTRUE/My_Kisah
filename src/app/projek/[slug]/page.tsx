import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Project } from '@/types/database';
import {
  ArrowLeft,
  Building2,
  User,
  CheckCircle2,
  Wrench,
  ExternalLink,
  Code2,
  Lock,
  Sparkles,
  Layers,
  Rocket,
} from 'lucide-react';

export default async function DetailProjekPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!data) {
    notFound();
  }

  const project = data as Project;
  const isCompleted = project.status === 'completed';
  const fullText = project.content || project.description;
  const paragraphs = fullText.split(/\n\s*\n/);

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      {/* Tombol Kembali */}
      <div>
        <Link
          href="/projek"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-sky-200 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Projek</span>
        </Link>
      </div>

      {/* Kartu Utama Studi Kasus */}
      <article className="overflow-hidden rounded-3xl border-2 border-zinc-900 bg-white shadow-[6px_6px_0px_0px_#18181b]">
        {/* Header Projek */}
        <header className="space-y-5 border-b-2 border-zinc-900 bg-sky-50 p-6 sm:p-9">
          {/* Deretan Badge */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3.5 py-1 shadow-[2px_2px_0px_0px_#18181b] ${
                project.project_type === 'company'
                  ? 'bg-violet-300 text-zinc-900'
                  : 'bg-sky-300 text-zinc-900'
              }`}
            >
              {project.project_type === 'company' ? (
                <>
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{project.client_or_company || 'Proyek Company'}</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5" />
                  <span>Proyek Pribadi</span>
                </>
              )}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3.5 py-1 shadow-[2px_2px_0px_0px_#18181b] ${
                isCompleted
                  ? 'bg-emerald-300 text-zinc-900'
                  : 'bg-amber-300 text-zinc-900'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Selesai (100%)</span>
                </>
              ) : (
                <>
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Lagi Dirakit ({project.progress_percentage}%)</span>
                </>
              )}
            </span>
          </div>

          {/* Judul & Ringkasan */}
          <div className="space-y-3">
            <h1 className="text-2xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
              {project.title}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-700 sm:text-base">
              {project.description}
            </p>
          </div>

          {/* Tech Stack Pills */}
          {project.tech_stack && project.tech_stack.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {project.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Tautan Aksi atau Segel NDA */}
          <div className="pt-2">
            {project.is_confidential ? (
              <div className="flex items-start gap-3 rounded-2xl border-2 border-zinc-900 bg-amber-100 p-4 text-xs font-bold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] sm:items-center">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-amber-300">
                  <Lock className="h-4 w-4 text-zinc-900" />
                </span>
                <span className="leading-relaxed">
                  <strong>Segel Rahasia Dapur (NDA):</strong> Kode sumber dan akses
                  aplikasi internal dilindungi perjanjian kerahasiaan, jadi nikmati cerita
                  arsitekturnya saja ya.
                </span>
              </div>
            ) : (
              (project.demo_url || project.repo_url) && (
                <div className="flex flex-wrap items-center gap-3">
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Buka Live Demo</span>
                    </a>
                  )}
                  {project.repo_url && (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-zinc-100 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                    >
                      <Code2 className="h-4 w-4" />
                      <span>Intip Source Code</span>
                    </a>
                  )}
                </div>
              )
            )}
          </div>
        </header>

        {/* Isi Utama */}
        <div className="space-y-8 p-6 sm:p-10">
          {/* Kotak Progres Jika Masih Berjalan */}
          {!isCompleted && (
            <section className="space-y-3 rounded-2xl border-2 border-zinc-900 bg-amber-50 p-5 shadow-[4px_4px_0px_0px_#18181b]">
              <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-zinc-900 sm:text-sm">
                <span>Progress Perakitan Sistem</span>
                <span className="rounded-lg border-2 border-zinc-900 bg-amber-300 px-2.5 py-0.5 text-zinc-900">
                  {project.progress_percentage}%
                </span>
              </div>

              <div className="h-4 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-white">
                <div
                  className="h-full bg-sky-400 transition-all duration-300"
                  style={{ width: `${project.progress_percentage}%` }}
                />
              </div>

              {project.latest_update && (
                <div className="flex items-start gap-2.5 rounded-xl border border-zinc-900/20 bg-white p-3 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>
                    <strong className="font-extrabold text-zinc-900">
                      Log Terbaru:
                    </strong>{' '}
                    {project.latest_update}
                  </span>
                </div>
              )}
            </section>
          )}

          {/* Penjelasan & Studi Kasus */}
          <section className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-sky-200 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
              <Layers className="h-4 w-4" />
              <span>Penjelasan & Studi Kasus</span>
            </div>

            <div className="space-y-5 text-base leading-8 text-zinc-800 sm:text-[17px]">
              {paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </section>
        </div>

        {/* Footer Penutup */}
        <footer className="flex flex-col items-start justify-between gap-4 border-t-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-5 sm:flex-row sm:items-center sm:px-10">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-700">
            <Rocket className="h-4 w-4 text-sky-600" />
            <span>Satu lagi blueprint tercatat dalam arsip dinasti.</span>
          </div>

          <Link
            href="/projek"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-sky-300 px-4 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-sky-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <span>Lihat Projek Lainnya</span>
          </Link>
        </footer>
      </article>
    </div>
  );
}