"use client";
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = String(formData.get('username') || '');
    const email = String(formData.get('email') || '');
    const password = String(formData.get('password') || '');

    setLoading(true);
    setError(null);
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    setLoading(false);
    if (res.ok) {
      router.push('/login');
    } else {
      const msg = await res.text();
      setError(msg || 'Kayıt başarısız');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Kayıt Ol</h1>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input name="username" placeholder="Kullanıcı adı" className="w-full border rounded px-3 py-2" />
        <input name="email" placeholder="Email" className="w-full border rounded px-3 py-2" />
        <input name="password" type="password" placeholder="Şifre" className="w-full border rounded px-3 py-2" />
        <button disabled={loading} className="w-full bg-black text-white rounded px-3 py-2 disabled:opacity-60">
          {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
        </button>
      </form>
    </div>
  );
}