"use client";
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function NewPostForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const image = formData.get('image');
    if (!image) {
      setError('Lütfen bir görsel seçin');
      return;
    }
    setLoading(true);
    setError(null);
    const res = await fetch('/api/posts', {
      method: 'POST',
      body: formData
    });
    setLoading(false);
    if (res.ok) {
      (e.currentTarget as HTMLFormElement).reset();
      router.refresh();
    } else {
      const msg = await res.text();
      setError(msg || 'Gönderi oluşturulamadı');
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xl space-y-3 border rounded p-4">
      <h2 className="font-semibold">Yeni gönderi</h2>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <input name="caption" placeholder="Açıklama" className="w-full border rounded px-3 py-2" />
      <input name="image" type="file" accept="image/*" className="w-full" />
      <button disabled={loading} className="bg-black text-white rounded px-4 py-2 disabled:opacity-60">
        {loading ? 'Yükleniyor...' : 'Paylaş'}
      </button>
    </form>
  );
}