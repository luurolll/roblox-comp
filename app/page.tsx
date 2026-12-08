
"use client";

import { useCallback, useEffect, useState } from "react";

type PlayerLookup = {
  id: string;
  roblox_user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  presence: string;
  last_place_name: string | null;
  created_at: string;
};

export default function Home() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<PlayerLookup | null>(null);
  const [history, setHistory] = useState<PlayerLookup[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const saved = window.localStorage.getItem("roblox-companion-lookups");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      setHistory([]);
    }
    setHistoryLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setProfile(null);

    try {
      const res = await fetch(
        `/api/roblox?username=${encodeURIComponent(trimmed)}`
      );
      const result = await res.json();

      if (!res.ok || result.error) {
        setError(result.error || "Lookup failed. Please try again.");
        return;
      }

      if (
        typeof result.robloxUserId !== "number" ||
        typeof result.username !== "string"
      ) {
        setError("Roblox returned an unexpected response. Please try again.");
        return;
      }

      const record = {
        id: `${result.robloxUserId}-${Date.now()}`,
        roblox_user_id: result.robloxUserId,
        username: result.username,
        display_name: result.displayName,
        avatar_url: result.avatarUrl,
        presence: "Not provided",
        last_place_name: null,
        created_at: new Date().toISOString(),
      };

      setProfile(record);

      setHistory((prev) => {
        const next = [
          record,
          ...prev.filter(
            (item) => item.roblox_user_id !== record.roblox_user_id
          ),
        ].slice(0, 20);

        window.localStorage.setItem(
          "roblox-companion-lookups",
          JSON.stringify(next)
        );

        return next;
      });
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id: string) {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      window.localStorage.setItem(
        "roblox-companion-lookups",
        JSON.stringify(next)
      );
      return next;
    });

    if (profile?.id === id) setProfile(null);
  }

  return (
    <main className="min-h-screen px-4 py-7 text-slate-100 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-violet-200">
              <span className="h-2 w-2 rounded-full bg-violet-300" />
              PRIVATE ROBLOX COMPANION
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              A tidy place for Roblox profiles and saved lookups.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-400">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
            Profile lookup ready
          </div>
        </header>

        <section className="panel mb-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="icon-tile">◎</div>
            <div>
              <h2 className="section-title">Roblox account</h2>
              <p className="section-subtitle">
                No Roblox login or security cookie is required.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-4 text-sm leading-6 text-slate-300">
            This companion uses public profile information for username
            lookups. It does not ask for or store your Roblox password,
            session cookie, or login token.
          </div>
        </section>

        <section className="panel mb-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="icon-tile">⌕</div>
            <div>
              <h2 className="section-title">Player profile</h2>
              <p className="section-subtitle">
                Find a public Roblox profile by username.
              </p>
            </div>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400">
                Roblox username
              </span>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter a Roblox username"
                autoComplete="off"
                className="field"
              />
            </label>
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="primary-btn sm:mt-[25px]"
            >
              {loading ? "Searching…" : "Look up profile"}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">
              {error}
            </p>
          )}

          {profile && (
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-violet-300/15 bg-violet-300/[0.06] p-4 sm:flex-row sm:items-center">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${profile.display_name} avatar`}
                  className="h-20 w-20 rounded-2xl border border-white/10 bg-slate-800 object-cover"
                />
              ) : (
                <div className="h-20 w-20 rounded-2xl bg-slate-800" />
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-semibold">
                  {profile.display_name}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  @{profile.username}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Roblox user ID: {profile.roblox_user_id}
                </p>
              </div>

              <a
                className="secondary-btn"
                href={`https://www.roblox.com/users/${profile.roblox_user_id}/profile`}
                target="_blank"
                rel="noreferrer"
              >
                Open Roblox profile ↗
              </a>
            </div>
          )}
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="panel">
            <div className="mb-3 flex items-center gap-3">
              <div className="icon-tile">♧</div>
              <div>
                <h2 className="section-title">Friends activity</h2>
                <p className="section-subtitle">Not connected</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-slate-400">
              Live friend-presence monitoring is not enabled in this safe
              version. No session cookie or private account credential is used.
            </p>
            <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs text-slate-500">
              Public profile lookup only
            </div>
          </section>

          <section className="panel">
            <div className="mb-3 flex items-center gap-3">
              <div className="icon-tile">♢</div>
              <div>
                <h2 className="section-title">Notifications</h2>
                <p className="section-subtitle">
                  Discord integration not connected
                </p>
              </div>
            </div>
            <p className="text-sm leading-6 text-slate-400">
              This area is reserved for future notifications that use
              supported, permitted data sources. No activity alerts are
              currently being collected or sent.
            </p>
            <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs text-slate-500">
              No bot token or Roblox cookie required for profile lookup
            </div>
          </section>
        </div>

        <section className="panel mt-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="icon-tile">↺</div>
              <div>
                <h2 className="section-title">Activity history</h2>
                <p className="section-subtitle">Your recent profile searches</p>
              </div>
            </div>
            <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-slate-400">
              {history.length} saved
            </span>
          </div>

          {historyLoading ? (
            <p className="py-5 text-sm text-slate-500">
              Loading saved lookups…
            </p>
          ) : history.length === 0 ? (
            <div className="empty-state">
              <span className="text-2xl">⌕</span>
              <p className="mt-2 text-sm font-medium text-slate-300">
                Nothing here yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Look up a username and saved profiles will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  {item.avatar_url ? (
                    <img
                      src={item.avatar_url}
                      alt=""
                      className="h-11 w-11 rounded-xl bg-slate-800 object-cover"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-xl bg-slate-800" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {item.display_name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      @{item.username} · ID {item.roblox_user_id}
                    </p>
                  </div>

                  <a
                    className="hidden text-xs text-violet-300 hover:text-violet-200 sm:block"
                    href={`https://www.roblox.com/users/${item.roblox_user_id}/profile`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Profile ↗
                  </a>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg px-2 py-1.5 text-xs text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-200"
                    aria-label={`Remove ${item.username} from history`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="pb-4 pt-8 text-center text-xs text-slate-600">
          Roblox Companion · Independent community project, not affiliated with Roblox
        </footer>
      </div>
    </main>
  );
}
