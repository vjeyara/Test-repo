import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fetchTwitterBookmarks } from "@/lib/twitter";
import { scrapeLinkedInSavedPosts } from "@/lib/linkedin-scraper";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = await req.json().catch(() => ({}));
  const platforms: string[] = body.platforms ?? ["twitter", "linkedin"];

  const results: Record<string, { synced: number; error?: string }> = {};

  // ── Twitter/X ────────────────────────────────────────────────────────────
  if (platforms.includes("twitter")) {
    try {
      const twitterAccount = await prisma.socialAccount.findUnique({
        where: { userId_platform: { userId, platform: "twitter" } },
      });

      if (!twitterAccount) {
        results.twitter = { synced: 0, error: "No Twitter account connected" };
      } else {
        const posts = await fetchTwitterBookmarks(
          twitterAccount.accessToken,
          twitterAccount.platformUserId
        );

        let synced = 0;
        for (const post of posts) {
          await prisma.savedPost.upsert({
            where: {
              userId_platform_externalId: {
                userId,
                platform: "twitter",
                externalId: post.externalId,
              },
            },
            create: {
              userId,
              platform: "twitter",
              externalId: post.externalId,
              authorName: post.authorName,
              authorHandle: post.authorHandle,
              content: post.content,
              url: post.url,
              mediaUrls: post.mediaUrls,
              savedAt: post.savedAt,
            },
            update: {
              content: post.content,
              mediaUrls: post.mediaUrls,
              syncedAt: new Date(),
            },
          });
          synced++;
        }
        results.twitter = { synced };
      }
    } catch (err) {
      results.twitter = {
        synced: 0,
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  // ── LinkedIn (Playwright scraper) ────────────────────────────────────────
  if (platforms.includes("linkedin")) {
    try {
      const creds = await prisma.linkedInCredentials.findUnique({
        where: { userId },
      });

      if (!creds) {
        results.linkedin = {
          synced: 0,
          error:
            "No LinkedIn credentials saved. Please add them in Settings.",
        };
      } else {
        const posts = await scrapeLinkedInSavedPosts(
          creds.email,
          creds.password
        );

        let synced = 0;
        for (const post of posts) {
          await prisma.savedPost.upsert({
            where: {
              userId_platform_externalId: {
                userId,
                platform: "linkedin",
                externalId: post.externalId,
              },
            },
            create: {
              userId,
              platform: "linkedin",
              externalId: post.externalId,
              authorName: post.authorName,
              authorHandle: post.authorHandle,
              content: post.content,
              url: post.url,
              mediaUrls: post.mediaUrls,
              savedAt: post.savedAt,
            },
            update: {
              content: post.content,
              mediaUrls: post.mediaUrls,
              syncedAt: new Date(),
            },
          });
          synced++;
        }
        results.linkedin = { synced };
      }
    } catch (err) {
      results.linkedin = {
        synced: 0,
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  return NextResponse.json({ ok: true, results });
}
