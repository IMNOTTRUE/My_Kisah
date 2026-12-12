import { createClient } from '@/lib/supabase/server';
import IdeList, { type IdeaWithFeedbacks } from '@/components/IdeList';
import { FlaskConical, Lightbulb } from 'lucide-react';

export default async function IdePage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('ideas')
    .select('*, idea_feedbacks(*)')
    .order('created_at', { ascending: false });

  const ideas = (data as IdeaWithFeedbacks[]) || [];

  return (
    <div className="space-y-8">
      {/* Header Halaman Kumpulan Ide */}
      <section className="rounded-3xl border-2 border-zinc-900 bg-violet-50 p-6 shadow-[6px_6px_0px_0px_#18181b] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-violet-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Lab Eksperimen & Isi Kepala</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-bold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
            <Lightbulb className="h-3.5 w-3.5 text-violet-600" />
            <span>{ideas.length} Ide Liar</span>
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Kumpulan Ide Gila &{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            Ruang Diskusi
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Isi kepala yang terlalu ramai kalau dipendam sendirian bisa bikin meledak. Silakan
          bedah gagasan mentah di bawah ini—bebas kasih kritik pedas buat nguji celahnya,
          atau lempar saran liar biar konsepnya makin tajam sebelum dieksekusi.
        </p>
      </section>

      {/* Daftar Ide & Kolom Kritik Saran */}
      <IdeList ideas={ideas} />
    </div>
  );
}