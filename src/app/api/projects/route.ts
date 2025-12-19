import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper to ensure a default user exists
async function getOrCreateUser() {
  const email = 'demo@example.com';
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        password: 'demo', // In a real app, hash this
      },
    });
  }
  return user;
}

export async function GET() {
  try {
    const user = await getOrCreateUser();
    const projects = await prisma.project.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json(projects);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, prompt } = await req.json();
    const user = await getOrCreateUser();

    const project = await prisma.project.create({
      data: {
        name,
        prompt,
        userId: user.id,
      },
    });

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
