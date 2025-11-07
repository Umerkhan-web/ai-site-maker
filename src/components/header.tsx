"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearOwner, setOwner } from "@/lib/owner";

type User = { email: string } | null;

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/auth/me");
        const d = await r.json();
        const u = d?.user || null;
        setUser(u);
        setOwner(u?.email || null); // sync owner namespace
      } catch {
        setUser(null);
        clearOwner();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    clearOwner();
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="w-full bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
        <button
          className="text-white font-bold"
          onClick={() => router.push("/")}
          title="AI Site Maker"
        >
          AI Site Maker
        </button>
        <div className="ml-auto flex items-center gap-3">
          {loading ? (
            <span className="text-gray-400 text-sm">…</span>
          ) : user ? (
            <>
              <span className="text-gray-300 text-sm">{user.email}</span>
              <button
                onClick={logout}
                className="bg-gray-700 hover:bg-gray-600 text-white rounded px-3 py-1 text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => router.push("/login")}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-1 text-sm"
              >
                Login
              </button>
              <button
                onClick={() => router.push("/signup")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded px-3 py-1 text-sm"
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
