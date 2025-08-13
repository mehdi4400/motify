"use client";
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function CommentForm({ postId }: { postId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/posts/${postId}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: value.trim() })
    });
    setLoading(false);
    if (res.ok) {
      setValue('');
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2 mt-2">
      <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Yorum yaz..." className="flex-1 border rounded px-3 py-1" />
      <button disabled={loading || !value.trim()} className="text-sm bg-gray-900 text-white rounded px-3 py-1 disabled:opacity-50">Gönder</button>
    </form>
  );
}