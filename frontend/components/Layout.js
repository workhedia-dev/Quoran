import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import api, { clearSession, getStoredUser } from "../services/api";

export default function Layout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const navigation = [
    { href: "/dashboard", label: user?.role === "teacher" ? "Association" : "Dashboard" },
    { href: "/quran", label: "Quran Browser" },
    { href: "/recitation/surah", label: "Surah Recitation" },
    { href: "/recordings", label: "Recordings" },
  ];

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch (_error) {
      // Token-based logout is client-driven; ignore network failures here.
    } finally {
      clearSession();
      router.push("/login");
    }
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="card-surface w-full p-5 lg:sticky lg:top-6 lg:h-fit lg:w-72">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.35em] text-accent">Quoran</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              {user?.role === "teacher" ? "Association Hub" : "Memorization Hub"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {user?.role === "teacher"
                ? "Manage groups, student logins, and weekly motivation."
                : "Read, record, practice, and move up your group ranking."}
            </p>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const active = router.pathname === item.href || router.asPath.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-accentSoft text-accent"
                      : "text-muted hover:bg-panelAlt hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 rounded-xl border border-stroke bg-night/60 p-4">
            <p className="text-sm text-muted">Signed in as</p>
            <p className="mt-1 font-medium text-white">{user?.name || "Guest"}</p>
            <p className="text-xs text-muted">{user?.login ? `@${user.login}` : "No active session"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-accentSoft px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-accent">
                {user?.role || "guest"}
              </span>
              {user?.group_name && (
                <span className="rounded-full border border-stroke px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-muted">
                  {user.group_name}
                </span>
              )}
            </div>
            {user?.teacher_name && <p className="mt-3 text-xs text-muted">Teacher: {user.teacher_name}</p>}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full rounded-xl border border-stroke px-4 py-2 text-sm text-white transition hover:border-accent hover:text-accent"
            >
              Logout
            </button>
          </div>
        </aside>

        <main className="w-full">{children}</main>
      </div>
    </div>
  );
}
