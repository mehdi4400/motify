import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import FollowButton from '@/components/FollowButton';
import PostCard, { PostCardPost } from '@/components/PostCard';
export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const session = await getServerSession(authOptions);
  const me = session?.user?.id as string | undefined;

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      _count: {
        select: { posts: true, followers: true, following: true }
      },
      ...(me ? { followers: { where: { followerId: me } } } : {}),
    }
  });

  if (!user) return <div className="max-w-3xl mx-auto p-4">Kullanıcı bulunamadı.</div>;

  const postsRaw = await prisma.post.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, username: true, image: true } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: me }, select: { userId: true } },
      comments: { orderBy: { createdAt: 'desc' }, take: 2, include: { author: { select: { username: true } } } }
    }
  });

  const posts: PostCardPost[] = postsRaw.map((p) => ({
    id: p.id,
    imageUrl: p.imageUrl,
    caption: p.caption,
    createdAt: p.createdAt,
    author: p.author,
    _count: p._count,
    likedByMe: p.likes.length > 0,
    comments: p.comments
  }));

  const isMe = me === user.id;
  let initialFollowing = false;
  if (me && !isMe) {
    const count = await prisma.follow.count({ where: { followerId: me, followingId: user.id } });
    initialFollowing = count > 0;
  }

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{user.username}</h1>
          <p className="text-sm text-gray-600">
            Gönderiler: {user._count.posts} · Takipçi: {user._count.followers} · Takip: {user._count.following}
          </p>
        </div>
        {!isMe && me && (
          <FollowButton targetUserId={user.id} initialFollowing={initialFollowing} />
        )}
      </div>

      <div className="flex flex-col items-center gap-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}