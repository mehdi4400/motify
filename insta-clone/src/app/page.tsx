import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import NewPostForm from '@/components/NewPostForm';
import PostCard, { PostCardPost } from '@/components/PostCard';

export default async function Home() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id as string;

  const postsRaw = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, username: true, image: true } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId }, select: { userId: true } },
      comments: {
        orderBy: { createdAt: 'desc' },
        take: 2,
        include: { author: { select: { username: true } } }
      }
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

  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto p-4 flex flex-col items-center gap-6">
        <NewPostForm />
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
