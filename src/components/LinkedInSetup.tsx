"use client";

import { useState, useEffect } from "react";

export default function LinkedInSetup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connectedEmail, setConnectedEmail] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/linkedin-credentials")
      .then((r) => r.json())
      .then((data) => {
        if (data.connected) {
          setConnected(true);
          setConnectedEmail(data.email);
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/linkedin-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setConnected(true);
        setConnectedEmail(email);
        setShowForm(false);
        setMessage("LinkedIn credentials saved.");
        setEmail("");
        setPassword("");
      } else {
        setMessage("Failed to save credentials.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    await fetch("/api/linkedin-credentials", { method: "DELETE" });
    setConnected(false);
    setConnectedEmail("");
    setMessage("LinkedIn credentials removed.");
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-700 text-white text-xs font-bold">
          in
        </span>
        <h3 className="font-semibold text-gray-900">LinkedIn Saved Posts</h3>
        {connected && (
          <span className="ml-auto text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
            ✓ Connected
          </span>
        )}
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        LinkedIn does not offer a public API for saved posts. This app uses
        browser automation (Playwright) to access your own saved posts.{" "}
        <strong>For personal use only.</strong>
      </p>

      {connected ? (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-700">
            Signed in as <strong>{connectedEmail}</strong>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="text-xs text-indigo-600 hover:underline"
            >
              Update
            </button>
            <button
              onClick={handleRemove}
              className="text-xs text-red-500 hover:underline"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="text-sm text-indigo-600 hover:underline font-medium"
        >
          + Add LinkedIn credentials
        </button>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="space-y-3 pt-2 border-t border-gray-100">
          <div>
            <label className="text-xs font-medium text-gray-700">
              LinkedIn Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">
              LinkedIn Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-blue-700 text-white text-sm font-medium py-2 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors"
            >
              {saving ? "Saving…" : "Save credentials"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {message && (
        <p className="text-xs text-gray-600">{message}</p>
      )}
    </div>
  );
}
