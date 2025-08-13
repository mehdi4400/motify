import LikeButton from './LikeButton';
import CommentForm from './CommentForm';

export type PostCardPost = {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: Date | string;
  author: { id: string; username: string; image: string | null };
  _count: { likes: number; comments: number };
  likedByMe: boolean;
  comments: Array<{ id: string; content: string; author: { username: string } }>;
};

export default function PostCard({ post }: { post: PostCardPost }) {
  const created = new Date(post.createdAt);
  return (
    <div className="border rounded w-full max-w-xl overflow-hidden">
      <div className="flex items-center gap-2 p-3 text-sm">
        <div className="w-7 h-7 rounded-full bg-gray-200" />
        <span className="font-medium">{post.author.username}</span>
        <span className="text-gray-500">· {created.toLocaleString()}</span>
      </div>
      <div className="bg-black">
        <img src={post.imageUrl} alt={post.caption ?? ''} className="w-full object-cover" />
      </div>
      <div className="p-3 space-y-2">
        <LikeButton postId={post.id} initialLiked={post.likedByMe} initialCount={post._count.likes} />
        {post.caption && <p className="text-sm"><span className="font-medium">{post.author.username}</span> {post.caption}</p>}
        <div className="space-y-1">
          {post.comments.map((c) => (
            <p key={c.id} className="text-sm"><span className="font-medium">{c.author.username}</span> {c.content}</p>
          ))}
          {post._count.comments > post.comments.length && (
            <p className="text-xs text-gray-500">{post._count.comments - post.comments.length} daha fazla yorum...</p>
          )}
        </div>
        <CommentForm postId={post.id} />
      </div>
    </div>
  );
}