/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';

export async function POST(_request: Request, context: any) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse('Yetkisiz', { status: 401 });

    const postId = context.params.postId as string;
    const userId = session.user.id as string;

    const existing = await prisma.like.findUnique({ where: { userId_postId: { userId, postId } } });
    if (existing) {
      await prisma.like.delete({ where: { userId_postId: { userId, postId } } });
    } else {
      await prisma.like.create({ data: { userId, postId } });
    }

    const likesCount = await prisma.like.count({ where: { postId } });
    return NextResponse.json({ liked: !existing, likesCount });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}