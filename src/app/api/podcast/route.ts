import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzePost, generatePodcastScript } from "@/lib/claude";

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
    include: { podcast: true },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Return cached script if already generated
  if (post.podcast?.script) {
    return NextResponse.json({
      script: post.podcast.script,
      analysis: post.podcast.analysis,
      episodeId: post.podcast.id,
    });
  }

  // Ensure we have an analysis first
  const analysis =
    post.podcast?.analysis ?? (await analyzePost(post.content));

  const script = await generatePodcastScript(
    post.content,
    analysis,
    post.authorName,
    post.platform === "twitter" ? "X (Twitter)" : "LinkedIn"
  );

  // Estimate duration: ~150 words per minute
  const wordCount = script.split(/\s+/).length;
  const duration = Math.round((wordCount / 150) * 60);

  const episode = await prisma.podcastEpisode.upsert({
    where: { postId },
    create: {
      userId,
      postId,
      analysis,
      script,
      duration,
    },
    update: { analysis, script, duration },
  });

  return NextResponse.json({
    script,
    analysis,
    episodeId: episode.id,
    duration,
  });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { searchParams } = new URL(req.url);
  const episodeId = searchParams.get("episodeId");

  if (!episodeId) {
    return NextResponse.json({ error: "episodeId is required" }, { status: 400 });
  }

  const episode = await prisma.podcastEpisode.findFirst({
    where: { id: episodeId, userId },
    include: { post: true },
  });

  if (!episode) {
    return NextResponse.json({ error: "Episode not found" }, { status: 404 });
  }

  return NextResponse.json(episode);
}
