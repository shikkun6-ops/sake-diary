"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type LoginFormProps = {
  redirectTo?: string;
  dict: {
    emailRequired: string;
    emailSent: string;
    googleLogin: string;
    emailPlaceholder: string;
    sending: string;
    sendLoginMail: string;
  };
};

export default function LoginForm({
  redirectTo,
  dict,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  function getSafeRedirectTo() {
    if (!redirectTo) return "/";

    if (redirectTo.startsWith("/")) {
      return redirectTo;
    }

    return "/";
  }

  function getCallbackUrl() {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("redirectTo", getSafeRedirectTo());
    return callbackUrl.toString();
  }

  async function handleGoogleLogin() {
    setMessage("");

    const { error } = await supabaseBrowser.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getCallbackUrl(),
      },
    });

    if (error) {
      setMessage(error.message);
    }
  }

  async function handleEmailLogin() {
    setMessage("");

    if (!email) {
      setMessage(dict.emailRequired);
      return;
    }

    setSending(true);

    const { error } = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: getCallbackUrl(),
      },
    });

    setSending(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(dict.emailSent);
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <button type="button" onClick={handleGoogleLogin} style={{ padding: 12 }}>
        {dict.googleLogin}
      </button>

      <hr />

      <input
        type="email"
        placeholder={dict.emailPlaceholder}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: 12, fontSize: 16 }}
      />

      <button
        type="button"
        onClick={handleEmailLogin}
        disabled={sending}
        style={{ padding: 12 }}
      >
        {sending ? dict.sending : dict.sendLoginMail}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}