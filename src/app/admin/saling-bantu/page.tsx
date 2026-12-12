'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { FriendProduct, ProductCategory } from '@/types/database';
import InstagramIcon from '@/components/InstagramIcon';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Upload,
  Store,
} from 'lucide-react';

const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'jasa', label: 'Jasa' },
  { value: 'makanan', label: 'Makanan' },
  { value: 'minuman', label: 'Minuman' },
  { value: 'lainnya', label: 'Lainnya' },
];

const PRICE_PRESETS = ['Menyesuaikan', 'Bisa Nego', 'Menyesuaikan & Bisa Nego'];

function cleanInstagramHandle(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .replace(/^@+/, '');
}

export default function AdminSalingBantuPage() {
  const supabase = createClient();

  const [products, setProducts] = useState<FriendProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // State Form
  const [ownerName, setOwnerName] = useState('');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('makanan');
  const [description, setDescription] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [instagramInput, setInstagramInput] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isActive, setIsActive] = useState(true);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('friend_products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data as FriendProduct[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId(null);
    setOwnerName('');
    setProductName('');
    setCategory('makanan');
    setDescription('');
    setPriceInput('');
    setInstagramInput('');
    setExistingImageUrl(null);
    setImageFile(null);
    setIsActive(true);
  }

  function handleEdit(item: FriendProduct) {
    setEditingId(item.id);
    setOwnerName(item.owner_name);
    setProductName(item.product_name);
    setCategory(item.category || 'makanan');
    setDescription(item.description);
    setPriceInput(item.price || '');
    setInstagramInput(item.instagram_username || '');
    setExistingImageUrl(item.image_url);
    setImageFile(null);
    setIsActive(item.is_active);
    setStatusMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadProductImage(file: File): Promise<string | null> {
    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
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
        finalImageUrl = await uploadProductImage(imageFile);
      }

      const cleanHandle = cleanInstagramHandle(instagramInput);
      const finalPrice = priceInput.trim() || 'Menyesuaikan';

      const payload = {
        owner_name: ownerName.trim(),
        product_name: productName.trim(),
        category,
        description: description.trim(),
        price: finalPrice,
        image_url: finalImageUrl,
        instagram_username: cleanHandle || null,
        is_active: isActive,
      };

      if (editingId) {
        const { error } = await supabase
          .from('friend_products')
          .update(payload)
          .eq('id', editingId);

        if (error) throw new Error(error.message);
        setStatusMsg({ type: 'ok', text: 'Data katalog berhasil diperbarui.' });
      } else {
        const { error } = await supabase.from('friend_products').insert([payload]);

        if (error) throw new Error(error.message);
        setStatusMsg({ type: 'ok', text: 'Produk/jasa teman berhasil ditambahkan.' });
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.';
      setStatusMsg({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: FriendProduct) {
    const { error } = await supabase
      .from('friend_products')
      .update({ is_active: !item.is_active })
      .eq('id', item.id);

    if (!error) {
      fetchProducts();
    }
  }

  async function handleDelete(item: FriendProduct) {
    if (!confirm(`Hapus "${item.product_name}" dari katalog Saling Bantu?`)) return;

    const { error } = await supabase.from('friend_products').delete().eq('id', item.id);
    if (!error) {
      if (item.image_url && item.image_url.includes('/product-images/')) {
        const filePath = item.image_url.split('/product-images/')[1];
        if (filePath) {
          await supabase.storage.from('product-images').remove([filePath]);
        }
      }
      if (editingId === item.id) resetForm();
      fetchProducts();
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
          Kelola Katalog Saling Bantu
        </h1>
      </div>

      {/* Form Tambah / Edit Produk & Jasa Teman */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            {editingId ? 'Edit Item Katalog' : 'Tambah Usaha / Produk Teman'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Item Baru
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
              Nama Produk / Jasa
            </label>
            <input
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Contoh: Jasa Desain Logo & Feed IG / Kopi Susu Aren"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Nama Pemilik / Usaha
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Contoh: Raka / Studio Raka"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Akun Instagram
            </label>
            <input
              type="text"
              required
              value={instagramInput}
              onChange={(e) => setInstagramInput(e.target.value)}
              placeholder="@username atau link profil IG"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Kolom Harga Fleksibel + Preset Cepat */}
        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Harga{' '}
            <span className="font-normal text-zinc-400">
              (isi nominal angka, atau ketik keterangan seperti Menyesuaikan / Bisa Nego)
            </span>
          </label>
          <input
            type="text"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            placeholder="Contoh: 25000 atau Mulai Rp 50.000 (Bisa Nego)"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400">Isi cepat:</span>
            {PRICE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPriceInput(preset)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  priceInput === preset
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Deskripsi Produk / Jasa
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan keunggulan produk/jasa, area layanan, varian rasa, atau cara pemesanan..."
            className="mt-1 w-full rounded-lg border border-zinc-300 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Foto Produk / Poster Jasa{' '}
            <span className="font-normal text-zinc-400">(maks. 2 MB)</span>
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-4">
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
              <span className="text-xs text-emerald-600">
                Foto sebelumnya sudah tersimpan (pilih file baru jika ingin mengganti).
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
            />
            Tampilkan di katalog publik sekarang
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan ke Katalog'}
          </button>
        </div>
      </form>

      {/* Daftar Item Katalog */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Daftar Katalog ({products.length})
        </h2>

        {loading ? (
          <p className="text-sm text-zinc-500">Memuat katalog...</p>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            Belum ada produk atau jasa teman di katalog.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {products.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-4">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="h-14 w-14 rounded-xl border border-zinc-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-zinc-100 text-zinc-400">
                      <Store className="h-6 w-6" />
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.is_active ? 'Aktif' : 'Disembunyikan'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-zinc-900">{item.product_name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span>Oleh {item.owner_name}</span>
                      <span>•</span>
                      <span className="font-medium text-zinc-700">
                        {item.price || 'Menyesuaikan'}
                      </span>
                      {item.instagram_username && (
                        <span className="inline-flex items-center gap-1 text-pink-600">
                          <InstagramIcon className="h-3 w-3" /> @{item.instagram_username}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    title={item.is_active ? 'Sembunyikan' : 'Tampilkan'}
                    className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50"
                  >
                    {item.is_active ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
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