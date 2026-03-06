"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingPodcast, setGeneratingPodcast] = useState(false);
  const [analysis, setAnalysis] = useState<string>("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/posts?limit=1`)
      .then((r) => r.json())
      .then((data) => {
        // Fetch the specific post by fetching all and filtering
        // In production, add a /api/posts/[id] route
        fetch(`/api/posts?limit=50`)
          .then((r) => r.json())
          .then((d) => {
            const found = d.posts?.find((p: Post) => p.id === id);
            if (found) {
              setPost(found);
              if (found.podcast?.analysis) {
                setAnalysis(found.podcast.analysis);
              }
            }
          });
      })
      .catch(() => setError("Failed to load post"))
      .finally(() => setLoadingPost(false));
  }, [id]);

  const handleAnalyze = async () => {
    if (!post) return;
    setAnalyzing(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysis(data.analysis);
      setPost((p) => p && { ...p, podcast: { id: data.episodeId, analysis: data.analysis, script: null, audioUrl: null } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGeneratePodcast = async () => {
    if (!post) return;
    setGeneratingPodcast(true);
    setError("");
    try {
      const res = await fetch("/api/podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      router.push(`/podcast/${data.episodeId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Podcast generation failed");
    } finally {
      setGeneratingPodcast(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading post…</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3">
        <p className="text-gray-600">Post not found.</p>
        <Link href="/dashboard" className="text-indigo-600 hover:underline text-sm">
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  const isTwitter = post.platform === "twitter";
  const platformLabel = isTwitter ? "𝕏 X (Twitter)" : "🔵 LinkedIn";
  const hasPodcast = !!post.podcast?.script;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Dashboard
          </Link>
          <span className="text-sm text-gray-400">/</span>
          <span className="text-sm text-gray-700 font-medium truncate">
            Post by {post.authorName}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Post card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                  isTwitter ? "bg-black text-white" : "bg-blue-700 text-white"
                }`}
              >
                {isTwitter ? "𝕏" : "in"}
              </span>
              <div>
                <p className="font-semibold text-gray-900">{post.authorName}</p>
                {post.authorHandle && (
                  <p className="text-gray-500 text-xs">{post.authorHandle}</p>
                )}
              </div>
            </div>
            <span className="text-xs text-gray-400">{platformLabel}</span>
          </div>

          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>

          {post.mediaUrls.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {post.mediaUrls.map((url, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={url}
                  alt="Media"
                  className="h-32 w-auto object-cover rounded-lg"
                />
              ))}
            </div>
          )}

          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-500 hover:underline"
          >
            View original post ↗
          </a>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Analysis section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">AI Analysis</h2>
            {!analysis && (
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {analyzing ? "Analyzing…" : "Analyze Post"}
              </button>
            )}
          </div>

          {analysis ? (
            <div className="prose prose-sm prose-gray max-w-none">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                {analysis}
              </pre>
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              Click &ldquo;Analyze Post&rdquo; to get an AI-powered breakdown
              of this post&apos;s themes, insights, and podcast potential.
            </p>
          )}
        </div>

        {/* Podcast generation */}
        {(analysis || hasPodcast) && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-3">
            <h2 className="font-semibold text-gray-900">🎙 Podcast Generation</h2>
            <p className="text-sm text-gray-500">
              Generate a full podcast script from this post&apos;s analysis.
              Claude will write a 3-5 minute engaging episode.
            </p>
            {hasPodcast ? (
              <Link
                href={`/podcast/${post.podcast!.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                🎧 View Podcast Episode
              </Link>
            ) : (
              <button
                onClick={handleGeneratePodcast}
                disabled={generatingPodcast || !analysis}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {generatingPodcast ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Generating…
                  </>
                ) : (
                  "Generate Podcast Script"
                )}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
