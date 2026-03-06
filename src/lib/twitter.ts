/**
 * Twitter/X API v2 — Fetch bookmarks for the authenticated user.
 * Requires the user's OAuth 2.0 access token with scope: bookmark.read
 *
 * Note: Bookmarks API requires Twitter Basic tier ($100/month) or higher.
 */

interface TwitterBookmark {
  id: string;
  text: string;
  author_id: string;
  created_at: string;
  attachments?: {
    media_keys?: string[];
  };
}

interface TwitterUser {
  id: string;
  name: string;
  username: string;
}

interface TwitterMedia {
  media_key: string;
  type: string;
  url?: string;
  preview_image_url?: string;
}

interface FetchedPost {
  externalId: string;
  authorName: string;
  authorHandle: string;
  content: string;
  url: string;
  mediaUrls: string[];
  savedAt: Date;
}

export async function fetchTwitterBookmarks(
  accessToken: string,
  userId: string
): Promise<FetchedPost[]> {
  const params = new URLSearchParams({
    max_results: "100",
    "tweet.fields": "created_at,author_id,attachments",
    expansions: "author_id,attachments.media_keys",
    "user.fields": "name,username",
    "media.fields": "url,preview_image_url,type",
  });

  const response = await fetch(
    `https://api.twitter.com/2/users/${userId}/bookmarks?${params}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Twitter API error ${response.status}: ${error}`);
  }

  const data = await response.json();

  if (!data.data || data.data.length === 0) {
    return [];
  }

  const tweets: TwitterBookmark[] = data.data;
  const users: TwitterUser[] = data.includes?.users ?? [];
  const media: TwitterMedia[] = data.includes?.media ?? [];

  const userMap = new Map(users.map((u) => [u.id, u]));
  const mediaMap = new Map(media.map((m) => [m.media_key, m]));

  return tweets.map((tweet) => {
    const author = userMap.get(tweet.author_id);
    const mediaUrls: string[] = [];

    if (tweet.attachments?.media_keys) {
      for (const key of tweet.attachments.media_keys) {
        const m = mediaMap.get(key);
        if (m) {
          const url = m.url ?? m.preview_image_url;
          if (url) mediaUrls.push(url);
        }
      }
    }

    return {
      externalId: tweet.id,
      authorName: author?.name ?? "Unknown",
      authorHandle: author?.username ? `@${author.username}` : "@unknown",
      content: tweet.text,
      url: author?.username
        ? `https://x.com/${author.username}/status/${tweet.id}`
        : `https://x.com/i/web/status/${tweet.id}`,
      mediaUrls,
      savedAt: new Date(tweet.created_at),
    };
  });
}
