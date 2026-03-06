"use client";

import { useState, useEffect, useCallback } from "react";
import PostCard from "./PostCard";

type Platform = "all" | "twitter" | "linkedin";

interface Post {
  id: string;
  platform: string;
  authorName: string;
  authorHandle: string;
  content: string;
  url: string;
  mediaUrls: string[];
  savedAt: string;
  podcast?: {
    id: string;
    analysis: string | null;
    script: string | null;
    audioUrl: string | null;
  } | null;
}

export default function PostFeed() {
  const [platform, setPlatform] = useState<Platform>("all");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  const fetchPosts = useCallback(
    async (reset = true) => {
      if (reset) setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "20" });
        if (platform !== "all") params.set("platform", platform);
        if (!reset && cursor) params.set("cursor", cursor);

        const res = await fetch(`/api/posts?${params}`);
        const data = await res.json();

        if (reset) {
          setPosts(data.posts ?? []);
        } else {
          setPosts((prev) => [...prev, ...(data.posts ?? [])]);
        }
        setHasMore(data.hasMore);
        setCursor(data.nextCursor);
      } finally {
        setLoading(false);
      }
    },
    [platform, cursor]
  );

  useEffect(() => {
    fetchPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platforms: ["twitter", "linkedin"] }),
      });
      const data = await res.json();

      const parts: string[] = [];
      if (data.results?.twitter) {
        const t = data.results.twitter;
        parts.push(
          t.error
            ? `X: ${t.error}`
            : `X: ${t.synced} post${t.synced !== 1 ? "s" : ""} synced`
        );
      }
      if (data.results?.linkedin) {
        const l = data.results.linkedin;
        parts.push(
          l.error
            ? `LinkedIn: ${l.error}`
            : `LinkedIn: ${l.synced} post${l.synced !== 1 ? "s" : ""} synced`
        );
      }
      setSyncResult(parts.join(" · "));
      await fetchPosts(true);
    } catch {
      setSyncResult("Sync failed. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Platform filter tabs */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
          {(["all", "twitter", "linkedin"] as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                platform === p
                  ? "bg-white shadow-sm text-gray-900"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {p === "all" ? "All" : p === "twitter" ? "𝕏 X" : "🔵 LinkedIn"}
            </button>
          ))}
        </div>

        {/* Sync button */}
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {syncing ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Syncing…
            </>
          ) : (
            "↻ Sync Now"
          )}
        </button>
      </div>

      {/* Sync result message */}
      {syncResult && (
        <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
          {syncResult}
        </p>
      )}

      {/* Post grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-gray-100 rounded-xl h-52 animate-pulse"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-gray-600 font-medium">No saved posts found</p>
          <p className="text-gray-400 text-sm mt-1">
            Click &ldquo;Sync Now&rdquo; to fetch your bookmarks from X and
            LinkedIn.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => fetchPosts(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
