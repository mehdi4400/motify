import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';
import { nanoid } from 'nanoid';
import fs from 'fs/promises';
import path from 'path';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, username: true, image: true } },
        _count: { select: { likes: true, comments: true } }
      }
    });
    return NextResponse.json({ posts });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse('Yetkisiz', { status: 401 });

    const form = await req.formData();
    const caption = String(form.get('caption') || '');
    const file = form.get('image');

    if (!file || typeof file === 'string') {
      return new NextResponse('Görsel gerekli', { status: 400 });
    }

    const fileExt = (() => {
      const type = (file as File).type || '';
      if (type.includes('png')) return 'png';
      if (type.includes('webp')) return 'webp';
      if (type.includes('jpeg') || type.includes('jpg')) return 'jpg';
      return 'jpg';
    })();

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    const id = nanoid();
    const fileName = `${id}.${fileExt}`;
    const filePath = path.join(uploadsDir, fileName);

    const fileBuffer = Buffer.from(await (file as File).arrayBuffer());
    await fs.writeFile(filePath, fileBuffer);

    const imageUrl = `/uploads/${fileName}`;

    const post = await prisma.post.create({
      data: {
        authorId: session.user.id as string,
        caption: caption || null,
        imageUrl
      }
    });

    return NextResponse.json({ post });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}