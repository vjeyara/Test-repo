import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth";
import PostFeed from "@/components/PostFeed";
import LinkedInSetup from "@/components/LinkedInSetup";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">🎙 PostCast</span>
            <span className="hidden sm:block text-xs text-gray-400 font-normal ml-1">
              Saved Posts Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">
              {session.user.name}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/auth/signin" });
              }}
            >
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* LinkedIn setup panel */}
        <div className="max-w-md">
          <LinkedInSetup />
        </div>

        {/* Post feed */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Saved Posts
          </h2>
          <PostFeed />
        </section>
      </main>
    </div>
  );
}
