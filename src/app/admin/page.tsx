import Link from 'next/link';
import { BookOpen, FolderGit2, Lightbulb, HeartHandshake, FileQuestion } from 'lucide-react';

const adminMenus = [
  {
    title: 'Kelola Cerita & Mukjizat',
    desc: 'Tulis, edit, atau terbitkan artikel cerita baru.',
    href: '/admin/cerita',
    icon: BookOpen,
  },
  {
    title: 'Kelola Projek',
    desc: 'Tambah projek pribadi/company dan perbarui persentase progres.',
    href: '/admin/projek',
    icon: FolderGit2,
  },
  {
    title: 'Kelola Ide & Moderasi Saran',
    desc: 'Posting ide baru dan setujui kritik/saran dari pengunjung.',
    href: '/admin/ide',
    icon: Lightbulb,
  },
  {
    title: 'Moderasi Saling Bantu',
    desc: 'Tinjau dan aktifkan pengajuan produk jualan teman.',
    href: '/admin/saling-bantu',
    icon: HeartHandshake,
  },
    {
    title: 'inpo loker',
    desc: 'ide cermelang yang ingin di impelemntasi',
    href: '/admin/quest-board',
    icon: FileQuestion,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Dashboard Pengelola</h1>
        <p className="text-sm text-zinc-600">
          Pilih modul konten yang ingin Anda kelola hari ini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {adminMenus.map((menu) => {
          const Icon = menu.icon;
          return (
            <Link
              key={menu.href}
              href={menu.href}
              className="rounded-xl border border-zinc-200 p-5 transition hover:border-blue-400 hover:bg-zinc-50"
            >
              <Icon className="h-5 w-5 text-blue-600" />
              <h2 className="mt-3 font-semibold text-zinc-900">{menu.title}</h2>
              <p className="mt-1 text-sm text-zinc-600">{menu.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}