import { createClient } from '@/lib/supabase/server';
import SalingBantuList from '@/components/SalingBantuList';
import type { FriendProduct } from '@/types/database';
import InstagramIcon from '@/components/InstagramIcon';
import { Mail, HeartHandshake, Store, Sparkles } from 'lucide-react';

// Ganti dengan username Instagram Anda (tanpa tanda @)
const ADMIN_INSTAGRAM = 'gilang_bima224';
const ADMIN_EMAIL = 'bimosakti151@gmail.com';

export default async function SalingBantuPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('friend_products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  const products = (data as FriendProduct[]) || [];

  const emailSubject = encodeURIComponent('Titip Promosi Katalog Saling Bantu');
  const emailBody = encodeURIComponent(
    'Halo Bimo,\n\nSaya mau titip promosi usaha/produk di halaman Saling Bantu:\n\n' +
      '- Nama Usaha / Pemilik: \n' +
      '- Nama Produk / Jasa: \n' +
      '- Kategori (Jasa / Makanan / Minuman): \n' +
      '- Deskripsi Singkat: \n' +
      '- Harga (opsional): \n' +
      '- Akun Instagram: @\n\n' +
      '(Lampirkan foto produk/jasanya di email ini ya)'
  );

  return (
    <div className="space-y-8">
      {/* Header Halaman Saling Bantu */}
      <section className="rounded-3xl border-2 border-zinc-900 bg-emerald-50 p-6 shadow-[6px_6px_0px_0px_#18181b] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-emerald-300 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sirkel Positif & Ekonomi Teman</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-bold text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]">
            <Store className="h-3.5 w-3.5 text-emerald-600" />
            <span>{products.length} Lapak Teman</span>
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Saling Bantu —{' '}
          <span className="inline-block -rotate-1 rounded-xl border-2 border-zinc-900 bg-white px-3 py-0.5 shadow-[3px_3px_0px_0px_#18181b]">
            Katalog Usaha Teman
          </span>
        </h1>

        {/* Kotak Prinsip / Punchline */}
        <div className="mt-5 rounded-2xl border-2 border-zinc-900 bg-amber-100 p-4 shadow-[3px_3px_0px_0px_#18181b] sm:p-5">
          <p className="text-sm font-bold leading-relaxed text-zinc-900 sm:text-base">
            &ldquo;Mereka bilang uang saya banyak karena tidak merokok. Uang tersebut memang
            saya gunakan untuk{' '}
            <span className="underline decoration-emerald-500 decoration-4 underline-offset-4">
              men-support teman-teman saya yang sedang berjualan
            </span>
            —daripada memperkaya pengusaha rokok.&rdquo;
          </p>
        </div>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          Kumpulan jasa, makanan, dan minuman milik teman-teman terdekat. Silakan langsung
          kunjungi Instagram mereka untuk memesan atau tanya-tanya biar dapur sirkel kita
          makin ngebul!
        </p>
      </section>

      {/* Kotak Ajakan Titip Promosi */}
      <section className="flex flex-col justify-between gap-5 rounded-3xl border-2 border-zinc-900 bg-white p-6 shadow-[5px_5px_0px_0px_#18181b] sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-200 px-3 py-1 text-xs font-extrabold text-zinc-900">
            <HeartHandshake className="h-4 w-4 text-emerald-800" />
            <span>Punya usaha atau jasa yang mau ikut dipajang?</span>
          </div>
          <p className="pt-1 text-xs leading-relaxed text-zinc-700 sm:text-sm">
            <strong className="font-extrabold text-zinc-900">Gratis as always</strong>,
            niatnya cuma mau bantu. Kirimkan foto, deskripsi, kategori, dan akun Instagram
            usahamu lewat DM Instagram saya atau email ke{' '}
            <strong className="font-extrabold text-zinc-900 underline decoration-amber-400 decoration-2 underline-offset-2">
              {ADMIN_EMAIL}
            </strong>
            .
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <a
            href={`https://instagram.com/${ADMIN_INSTAGRAM}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-pink-200 px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-pink-300 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <InstagramIcon className="h-4 w-4" />
            <span>DM Instagram</span>
          </a>

          <a
            href={`mailto:${ADMIN_EMAIL}?subject=${emailSubject}&body=${emailBody}`}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[5px_5px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Mail className="h-4 w-4" />
            <span>Kirim Email</span>
          </a>
        </div>
      </section>

      {/* Daftar Produk & Jasa */}
      <SalingBantuList products={products} />
    </div>
  );
}