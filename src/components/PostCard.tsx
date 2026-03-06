"use client";

import Link from "next/link";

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

export default function PostCard({ post }: { post: Post }) {
  const isTwitter = post.platform === "twitter";
  const platformIcon = isTwitter ? "𝕏" : "in";
  const platformColor = isTwitter
    ? "bg-black text-white"
    : "bg-blue-700 text-white";
  const hasPodcast = !!post.podcast?.script;

  const truncated =
    post.content.length > 280
      ? post.content.slice(0, 280) + "…"
      : post.content;

  const formattedDate = new Date(post.savedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 ${platformColor}`}
          >
            {platformIcon}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate text-sm">
              {post.authorName}
            </p>
            {post.authorHandle && (
              <p className="text-gray-500 text-xs truncate">
                {post.authorHandle}
              </p>
            )}
          </div>
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">
          {formattedDate}
        </span>
      </div>

      {/* Content */}
      <p className="text-gray-700 text-sm leading-relaxed">{truncated}</p>

      {/* Media preview */}
      {post.mediaUrls.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {post.mediaUrls.slice(0, 3).map((url, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={url}
              alt="Media"
              className="h-20 w-28 object-cover rounded-lg flex-shrink-0"
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          View original ↗
        </a>
        <div className="flex items-center gap-2">
          {hasPodcast && (
            <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
              🎙 Podcast ready
            </span>
          )}
          <Link
            href={`/posts/${post.id}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {hasPodcast ? "View Podcast" : "Analyze → 🎙"}
          </Link>
        </div>
      </div>
    </div>
  );
}
