import { signIn } from "@/lib/auth";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">🎙 PostCast</h1>
          <p className="mt-2 text-gray-500 text-sm">
            Turn your saved posts into podcast episodes
          </p>
        </div>

        <div className="space-y-3">
          <form
            action={async () => {
              "use server";
              await signIn("twitter", { redirectTo: "/dashboard" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-900 transition-colors"
            >
              <span className="text-lg font-bold">𝕏</span>
              Sign in with X (Twitter)
            </button>
          </form>

          <p className="text-xs text-center text-gray-400">
            LinkedIn uses browser automation — you&apos;ll set up credentials
            inside the dashboard after signing in.
          </p>
        </div>

        <p className="text-xs text-center text-gray-400 leading-relaxed">
          By signing in, you agree to use this app responsibly and only for
          your own account data.
        </p>
      </div>
    </div>
  );
}
