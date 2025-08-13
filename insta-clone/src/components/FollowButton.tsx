"use client";
import { useState } from 'react';

export default function FollowButton({ targetUserId, initialFollowing, onChange }: { targetUserId: string; initialFollowing: boolean; onChange?: (following: boolean) => void }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (loading) return;
    setLoading(true);
    const res = await fetch('/api/follow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId })
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      onChange?.(data.following);
    }
  }

  return (
    <button onClick={toggle} disabled={loading} className="text-sm bg-gray-900 text-white rounded px-3 py-1 disabled:opacity-50">
      {following ? 'Takiptesin' : 'Takip Et'}
    </button>
  );
}