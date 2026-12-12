'use client';

import { useState } from 'react';
import type { FriendProduct, ProductCategory } from '@/types/database';
import InstagramIcon from '@/components/InstagramIcon';
import {
  Briefcase,
  Utensils,
  Coffee,
  Tag,
  Store,
  ExternalLink,
  User,
} from 'lucide-react';

const TABS: { key: 'all' | ProductCategory; label: string }[] = [
  { key: 'all', label: 'Semua Lapak' },
  { key: 'jasa', label: 'Jasa' },
  { key: 'makanan', label: 'Makanan' },
  { key: 'minuman', label: 'Minuman' },
  { key: 'lainnya', label: 'Lainnya' },
];

const CATEGORY_META: Record<
  ProductCategory,
  { label: string; badgeClass: string; Icon: typeof Briefcase }
> = {
  jasa: {
    label: 'Jasa',
    badgeClass: 'bg-sky-300 text-zinc-900',
    Icon: Briefcase,
  },
  makanan: {
    label: 'Makanan',
    badgeClass: 'bg-amber-300 text-zinc-900',
    Icon: Utensils,
  },
  minuman: {
    label: 'Minuman',
    badgeClass: 'bg-teal-300 text-zinc-900',
    Icon: Coffee,
  },
  lainnya: {
    label: 'Lainnya',
    badgeClass: 'bg-violet-300 text-zinc-900',
    Icon: Tag,
  },
};

function formatPriceDisplay(rawPrice: string | null): string {
  if (!rawPrice || !rawPrice.trim()) {
    return 'Menyesuaikan';
  }

  const trimmed = rawPrice.trim();
  // Jika isinya murni angka (contoh: "25000"), format otomatis ke Rupiah
  if (/^\d+$/.test(trimmed)) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(trimmed));
  }

  // Jika teks (contoh: "Menyesuaikan", "Bisa Nego", "Mulai Rp 50.000")
  return trimmed;
}

export default function SalingBantuList({ products }: { products: FriendProduct[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Bar Filter Kategori */}
      <div className="flex flex-wrap gap-2.5 rounded-2xl border-2 border-zinc-900 bg-white p-3.5 shadow-[4px_4px_0px_0px_#18181b]">
        {TABS.map((tab) => {
          const active = selectedCategory === tab.key;
          const count =
            tab.key === 'all'
              ? products.length
              : products.filter((item) => item.category === tab.key).length;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedCategory(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 sm:text-sm ${
                active
                  ? '-translate-x-0.5 -translate-y-0.5 border-zinc-900 bg-emerald-300 text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-900 hover:bg-emerald-100 hover:text-zinc-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                  active
                    ? 'border border-zinc-900 bg-white text-zinc-900'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid Kartu Katalog */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-zinc-900 bg-white p-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-emerald-200 shadow-[3px_3px_0px_0px_#18181b]">
            <Store className="h-6 w-6 text-zinc-900" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-extrabold text-zinc-900">
              Belum ada lapak teman di kategori ini
            </p>
            <p className="text-sm text-zinc-600">
              Coba intip kategori lain atau titip promosi usahamu lewat tombol di atas!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((item) => {
            const meta = CATEGORY_META[item.category] || CATEGORY_META.lainnya;
            const CategoryIcon = meta.Icon;
            const cleanHandle = (item.instagram_username || '').replace(/^@+/, '');
            const igUrl = cleanHandle ? `https://instagram.com/${cleanHandle}` : null;

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-3xl border-2 border-zinc-900 bg-white shadow-[5px_5px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_#18181b]"
              >
                {/* Foto Produk / Jasa */}
                <div className="relative aspect-[4/3] w-full border-b-2 border-zinc-900 bg-emerald-50/60">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-500">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-white shadow-[2px_2px_0px_0px_#18181b]">
                        <Store className="h-6 w-6 text-zinc-800" />
                      </span>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-600">
                        Tanpa Foto
                      </span>
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3 py-1 text-xs font-extrabold shadow-[2px_2px_0px_0px_#18181b] ${meta.badgeClass}`}
                  >
                    <CategoryIcon className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                  </span>
                </div>

                {/* Konten Kartu */}
                <div className="flex flex-1 flex-col justify-between space-y-5 p-5">
                  <div className="space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900/20 bg-zinc-100 px-2.5 py-0.5 text-xs font-bold text-zinc-700">
                      <User className="h-3 w-3 text-emerald-700" />
                      <span>Lapak: {item.owner_name}</span>
                    </div>

                    <h2 className="text-xl font-black leading-snug text-zinc-900">
                      {item.product_name}
                    </h2>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                      {item.description}
                    </p>
                  </div>

                  {/* Harga & Tombol Instagram */}
                  <div className="space-y-3 border-t-2 border-dashed border-zinc-200 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                        Harga / Tarif
                      </span>
                      <span className="rounded-xl border-2 border-zinc-900 bg-amber-200 px-3 py-1 text-xs font-black text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] sm:text-sm">
                        {formatPriceDisplay(item.price)}
                      </span>
                    </div>

                    {igUrl ? (
                      <a
                        href={igUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 bg-pink-300 px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-pink-400 hover:shadow-[4px_4px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                      >
                        <InstagramIcon className="h-4 w-4" />
                        <span>@{cleanHandle}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 py-2 text-center text-xs font-bold text-zinc-500">
                        Akun Instagram belum dicantumkan
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}