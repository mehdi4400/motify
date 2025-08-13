import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse('Yetkisiz', { status: 401 });

    const { targetUserId } = await req.json();
    const me = session.user.id as string;
    if (!targetUserId || targetUserId === me) return new NextResponse('Geçersiz kullanıcı', { status: 400 });

    const exists = await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: me, followingId: targetUserId } } });

    if (exists) {
      await prisma.follow.delete({ where: { followerId_followingId: { followerId: me, followingId: targetUserId } } });
    } else {
      await prisma.follow.create({ data: { followerId: me, followingId: targetUserId } });
    }

    const followersCount = await prisma.follow.count({ where: { followingId: targetUserId } });
    return NextResponse.json({ following: !exists, followersCount });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}