"use client";
import { useState } from 'react';

export default function LikeButton({ postId, initialLiked, initialCount }: { postId: string; initialLiked: boolean; initialCount: number }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggleLike() {
    if (loading) return;
    setLoading(true);
    const oldLiked = liked;
    const oldCount = count;
    setLiked(!oldLiked);
    setCount(oldLiked ? oldCount - 1 : oldCount + 1);

    const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
    if (!res.ok) {
      setLiked(oldLiked);
      setCount(oldCount);
    } else {
      const data = await res.json();
      setLiked(data.liked);
      setCount(data.likesCount);
    }
    setLoading(false);
  }

  return (
    <button onClick={toggleLike} className={`text-sm ${liked ? 'text-pink-600' : 'text-gray-600'}`}>
      ♥ {count}
    </button>
  );
}