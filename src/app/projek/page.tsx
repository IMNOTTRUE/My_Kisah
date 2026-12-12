import { createClient } from '@/lib/supabase/server';
import ProjekList from '@/components/ProjekList';
import type { Project } from '@/types/database';
import { FolderGit2, Wrench, CheckCircle2, Rocket } from 'lucide-react';

export default async function ProjekPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('status', { ascending: false }) // Menampilkan 'on_progress' lebih dulu, lalu 'completed'
    .order('updated_at', { ascending: false });

  const projects = (data as Project[]) || [];
  const onProgressCount = projects.filter((p) => p.status === 'on_progress').length;
  const completedCount = projects.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-8">
      {/* Header Halaman Projek */}
      <section className="rounded-3xl border-2 border-zinc-900 bg-sky-50 p-6 shadow-[6px_6px_0px_0px_#18181b] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-sky-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
            <Rocket className="h-3.5 w-3.5" />
            <span>Karya Nyata & Sistem Dinasti</span>
          </div>

          {/* Statistik Projek Otomatis */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
              <FolderGit2 className="h-3.5 w-3.5 text-sky-600" />
              <span>{projects.length} Total</span>
            </span>

            {onProgressCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-amber-300 px-3 py-1 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
                <Wrench className="h-3.5 w-3.5" />
                <span>{onProgressCount} Lagi Dirakit</span>
              </span>
            )}

            {completedCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-emerald-300 px-3 py-1 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{completedCount} Sudah Rilis</span>
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Daftar Projek{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            Pribadi & Company
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Bukti nyata kalau isi kepala yang berisik bisa berubah jadi sistem beneran. Mulai
          dari eksperimen iseng sampai sistem operasional skala perusahaan (beberapa ada yang
          kena segel NDA, jadi intip studi kasusnya saja ya).
        </p>
      </section>

      {/* Daftar & Filter Projek */}
      <ProjekList projects={projects} />
    </div>
  );
}