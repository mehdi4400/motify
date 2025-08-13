"use client";
import { FormEvent, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const emailOrUsername = String(formData.get('emailOrUsername') || '');
    const password = String(formData.get('password') || '');
    setLoading(true);
    setError(null);
    const res = await signIn('credentials', {
      emailOrUsername,
      password,
      redirect: false
    });
    setLoading(false);
    if (res?.ok) {
      router.push('/');
    } else {
      setError('Giriş başarısız. Bilgileri kontrol edin.');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Giriş</h1>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input name="emailOrUsername" placeholder="Email veya kullanıcı adı" className="w-full border rounded px-3 py-2" />
        <input name="password" type="password" placeholder="Şifre" className="w-full border rounded px-3 py-2" />
        <button disabled={loading} className="w-full bg-black text-white rounded px-3 py-2 disabled:opacity-60">
          {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>
      </form>
    </div>
  );
}