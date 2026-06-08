"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

type UserStatusProps = {
  lang: string;
  dict: {
    checking: string;
    guest: string;
    login: string;
    loggedIn: string;
    logout: string;
  };
};

export default function UserStatus({ 
  lang, dict,
 }: UserStatusProps) {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session },
      } = await supabaseBrowser.auth.getSession();

      setEmail(session?.user.email ?? null);
      setLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabaseBrowser.auth.onAuthStateChange(
      (_event, session) => {
        setEmail(session?.user?.email ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return <span>{dict.checking}</span>;
  }

  if (!email) {
    return (
      <div>
        <span>{dict.guest}</span>{" "}
        <Link href={`/${lang}/login`}>{dict.login}</Link>
      </div>
    );
  }

  return (
    <div>
      <span>{dict.loggedIn}：{email}</span>{" "}
      <LogoutButton lang={lang} label={dict.logout} />
    </div>
  );
}