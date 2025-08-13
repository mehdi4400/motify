import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6)
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return new NextResponse('Geçersiz veri', { status: 400 });
    }
    const { username, email, password } = parsed.data;

    const exists = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }]
      }
    });
    if (exists) {
      return new NextResponse('Kullanıcı adı ya da email kullanımda', { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        email,
        passwordHash
      }
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return new NextResponse('Sunucu hatası', { status: 500 });
  }
}