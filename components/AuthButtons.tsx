"use client";

import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { usePathname, useSearchParams } from "next/navigation";

export default function AuthButtons() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentUrl =
    searchParams.toString().length > 0
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

  async function handleGoogleLogin() {
    const origin = window.location.origin;

    await supabaseBrowser.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?redirectTo=${encodeURIComponent(
          currentUrl
        )}`,
      },
    });
  }

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();
    window.location.reload();
  }

  return (
    <div>
      <button type="button" onClick={handleGoogleLogin}>
        Googleでログイン
      </button>

      <button type="button" onClick={handleLogout}>
        ログアウト
      </button>
    </div>
  );
}