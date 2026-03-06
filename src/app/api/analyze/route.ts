import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzePost } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { postId } = await req.json();

  if (!postId) {
    return NextResponse.json({ error: "postId is required" }, { status: 400 });
  }

  const post = await prisma.savedPost.findFirst({
    where: { id: postId, userId },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Return existing analysis if already done
  const existing = await prisma.podcastEpisode.findUnique({
    where: { postId },
  });
  if (existing?.analysis) {
    return NextResponse.json({ analysis: existing.analysis, episodeId: existing.id });
  }

  const analysis = await analyzePost(post.content);

  const episode = await prisma.podcastEpisode.upsert({
    where: { postId },
    create: {
      userId,
      postId,
      analysis,
      script: "",
    },
    update: { analysis },
  });

  return NextResponse.json({ analysis, episodeId: episode.id });
}
