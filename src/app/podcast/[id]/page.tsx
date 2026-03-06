"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface Episode {
  id: string;
  analysis: string;
  script: string;
  audioUrl: string | null;
  duration: number | null;
  createdAt: string;
  post: {
    id: string;
    platform: string;
    authorName: string;
    authorHandle: string;
    content: string;
    url: string;
  };
}

export default function PodcastPage() {
  const { id } = useParams<{ id: string }>();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"script" | "analysis">("script");

  useEffect(() => {
    fetch(`/api/podcast?episodeId=${id}`)
      .then((r) => r.json())
      .then(setEpisode)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleCopy = () => {
    if (!episode) return;
    navigator.clipboard.writeText(episode.script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!episode) return;
    const blob = new Blob([episode.script], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `podcast-episode-${episode.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading episode…</div>
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3">
        <p className="text-gray-600">Episode not found.</p>
        <Link href="/dashboard" className="text-indigo-600 hover:underline text-sm">
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  const isTwitter = episode.post.platform === "twitter";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Dashboard
          </Link>
          <span className="text-sm text-gray-400">/</span>
          <Link
            href={`/posts/${episode.post.id}`}
            className="text-sm text-gray-500 hover:text-gray-700 truncate max-w-xs"
          >
            Post by {episode.post.authorName}
          </Link>
          <span className="text-sm text-gray-400">/</span>
          <span className="text-sm text-gray-700 font-medium">Podcast</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Episode header */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white space-y-3">
          <div className="flex items-center gap-2 text-indigo-200 text-sm">
            <span
              className={`inline-flex items-center justify-center w-5 h-5 rounded text-xs font-bold ${
                isTwitter ? "bg-black" : "bg-blue-500"
              }`}
            >
              {isTwitter ? "𝕏" : "in"}
            </span>
            {episode.post.authorName}
            {episode.post.authorHandle && ` · ${episode.post.authorHandle}`}
          </div>
          <h1 className="text-2xl font-bold">🎙 Podcast Episode</h1>
          <div className="flex items-center gap-4 text-sm text-indigo-200">
            {episode.duration && (
              <span>⏱ ~{formatDuration(episode.duration)}</span>
            )}
            <span>
              📅{" "}
              {new Date(episode.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Original post snippet */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Original Post
          </p>
          <p className="text-gray-700 text-sm line-clamp-3">
            {episode.post.content}
          </p>
          <a
            href={episode.post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-500 hover:underline"
          >
            View original ↗
          </a>
        </div>

        {/* Audio player (shown only when audioUrl exists) */}
        {episode.audioUrl && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">🎧 Audio</h2>
            <audio
              controls
              src={episode.audioUrl}
              className="w-full"
            />
          </div>
        )}

        {!episode.audioUrl && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <strong>Audio generation</strong> — Connect an ElevenLabs API key in
            settings to generate audio from this script.
          </div>
        )}

        {/* Script / Analysis tabs */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab("script")}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === "script"
                  ? "text-indigo-600 border-b-2 border-indigo-600 -mb-px"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Podcast Script
            </button>
            <button
              onClick={() => setActiveTab("analysis")}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === "analysis"
                  ? "text-indigo-600 border-b-2 border-indigo-600 -mb-px"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              AI Analysis
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === "script" ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-gray-400">
                    Generated by Claude claude-sonnet-4-6
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {copied ? "✓ Copied!" : "Copy"}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Download .txt
                    </button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                  {episode.script}
                </pre>
              </>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                {episode.analysis}
              </pre>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
