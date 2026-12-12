'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Project, ProjectStatus, ProjectType } from '@/types/database';
import {
  Building2,
  User,
  CheckCircle2,
  Wrench,
  ExternalLink,
  Code2,
  Lock,
  Sparkles,
  FileText,
  FolderGit2,
} from 'lucide-react';

export default function ProjekList({ projects }: { projects: Project[] }) {
  const [typeFilter, setTypeFilter] = useState<'all' | ProjectType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');

  const filteredProjects = projects.filter((item) => {
    const matchType = typeFilter === 'all' || item.project_type === typeFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchType && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Bar Filter Ganda: Tipe Projek & Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-[4px_4px_0px_0px_#18181b]">
        {/* Filter Kategori */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-black uppercase tracking-wider text-zinc-500">
            Kategori:
          </span>
          {(
            [
              { key: 'all', label: 'Semua' },
              { key: 'personal', label: 'Proyek Pribadi' },
              { key: 'company', label: 'Proyek Company' },
            ] as const
          ).map((tab) => {
            const active = typeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                  active
                    ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-sky-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-sky-100 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Filter Status */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-black uppercase tracking-wider text-zinc-500">
            Status:
          </span>
          {(
            [
              { key: 'all', label: 'Semua' },
              { key: 'on_progress', label: 'Lagi Dirakit' },
              { key: 'completed', label: 'Selesai' },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                  active
                    ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-amber-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-amber-100 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Kartu Projek */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-zinc-900 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-sky-200 shadow-[3px_3px_0px_0px_#18181b]">
            <FolderGit2 className="h-6 w-6 text-zinc-900" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-extrabold text-zinc-900">
              Belum ada blueprint di kombinasi filter ini
            </p>
            <p className="text-sm text-zinc-600">
              Coba ganti filter kategori atau statusnya untuk melihat rakitan projek yang lain.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const isCompleted = project.status === 'completed';

            return (
              <article
                key={project.id}
                className="group flex flex-col justify-between rounded-2xl border-2 border-zinc-900 bg-white p-6 shadow-[4px_4px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-sky-50/30 hover:shadow-[7px_7px_0px_0px_#18181b]"
              >
                <div className="space-y-4">
                  {/* Badge Tipe & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${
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
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3 py-0.5 shadow-[2px_2px_0px_0px_#18181b] ${
                        isCompleted
                          ? 'bg-emerald-300 text-zinc-900'
                          : 'bg-amber-300 text-zinc-900'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <Wrench className="h-3.5 w-3.5" />
                          <span>Lagi Dirakit</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Judul & Ringkasan */}
                  <div>
                    <Link
                      href={`/projek/${project.slug}`}
                      className="text-xl font-black leading-snug text-zinc-900 decoration-sky-400 decoration-4 underline-offset-4 group-hover:underline"
                    >
                      {project.title}
                    </Link>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-700">
                      {project.description}
                    </p>
                  </div>

                  {/* Progress Bar & Catatan Update (Khusus On Progress) */}
                  {!isCompleted && (
                    <div className="space-y-2.5 rounded-2xl border-2 border-zinc-900 bg-amber-50 p-4 shadow-[3px_3px_0px_0px_#18181b]">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="uppercase tracking-wider text-zinc-800">
                          Progres Perakitan
                        </span>
                        <span className="rounded-md border border-zinc-900 bg-amber-300 px-2 py-0.5 text-zinc-900">
                          {project.progress_percentage}%
                        </span>
                      </div>

                      <div className="h-3 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-white">
                        <div
                          className="h-full bg-sky-400 transition-all duration-300"
                          style={{ width: `${project.progress_percentage}%` }}
                        />
                      </div>

                      {project.latest_update && (
                        <p className="flex items-start gap-1.5 pt-0.5 text-xs leading-relaxed text-zinc-700">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>
                            <strong className="font-extrabold text-zinc-900">
                              Log Update:
                            </strong>{' '}
                            {project.latest_update}
                          </span>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tech Stack */}
                  {project.tech_stack && project.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-xs font-bold text-zinc-800"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bagian Bawah: Tombol Penjelasan Detail + Demo / Source Code / NDA */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-zinc-200 pt-4">
                  <Link
                    href={`/projek/${project.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-sky-300 px-3.5 py-2 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-sky-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Detail Penjelasan</span>
                  </Link>

                  {project.is_confidential ? (
                    <span
                      title="Kode sumber dan link internal dilindungi perjanjian kerahasiaan (NDA)"
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-amber-200 px-3 py-1.5 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Segel NDA</span>
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-3 py-1.5 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[3px_3px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Demo</span>
                        </a>
                      )}
                      {project.repo_url && (
                        <a
                          href={project.repo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-1.5 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-zinc-100 hover:shadow-[3px_3px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>Kode</span>
                        </a>
                      )}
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