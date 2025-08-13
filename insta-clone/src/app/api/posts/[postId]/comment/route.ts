/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';

export async function POST(request: Request, context: any) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse('Yetkisiz', { status: 401 });

    const { content } = await request.json();
    if (!content || typeof content !== 'string' || content.trim().length < 1) {
      return new NextResponse('Yorum boş olamaz', { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId: context.params.postId as string,
        authorId: session.user.id as string,
        content: content.trim()
      }
    });

    return NextResponse.json({ comment });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}