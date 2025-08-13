"use client";
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export default function NavBar() {
  const { data } = useSession();
  return (
    <header className="w-full border-b">
      <div className="max-w-3xl mx-auto px-4 h-12 flex items-center justify-between">
        <Link href="/" className="font-semibold">Insta-Clone</Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/">Ana Sayfa</Link>
          <Link href="/profile">Profil</Link>
          {data?.user ? (
            <button onClick={() => signOut({ callbackUrl: '/login' })} className="bg-gray-900 text-white rounded px-3 py-1">Çıkış</button>
          ) : (
            <Link href="/login" className="bg-gray-900 text-white rounded px-3 py-1">Giriş</Link>
          )}
        </nav>
      </div>
    </header>
  );
}