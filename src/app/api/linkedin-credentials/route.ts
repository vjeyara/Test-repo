import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Save LinkedIn credentials for scraping
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  await prisma.linkedInCredentials.upsert({
    where: { userId },
    create: { userId, email, password },
    update: { email, password },
  });

  return NextResponse.json({ ok: true });
}

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const creds = await prisma.linkedInCredentials.findUnique({
    where: { userId },
    select: { email: true, updatedAt: true },
  });

  return NextResponse.json(
    creds ? { connected: true, email: creds.email } : { connected: false }
  );
}

export async function DELETE(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  await prisma.linkedInCredentials.deleteMany({ where: { userId } });

  return NextResponse.json({ ok: true });
}
