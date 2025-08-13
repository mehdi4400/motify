import type { NextAuthOptions, User } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const credentialsSchema = z.object({
  emailOrUsername: z.string().min(1),
  password: z.string().min(6)
});

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        emailOrUsername: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;
        const { emailOrUsername, password } = parsed.data;

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: emailOrUsername },
              { username: emailOrUsername }
            ]
          }
        });
        if (!user || !user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        const authUser: User = {
          id: user.id,
          name: user.name ?? user.username,
          email: user.email ?? undefined,
          image: user.image ?? undefined
        };
        return authUser;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      const t = token as JWT;
      if (user && user.id) t.userId = user.id;
      return t;
    },
    async session({ session, token }) {
      if (token && typeof token === 'object' && 'userId' in token && token.userId) {
        session.user.id = token.userId as string;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login'
  }
};