"use client";

import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type LogoutButtonProps = {
  lang: string;
  label: string;
};

export default function LogoutButton({ lang, label }: LogoutButtonProps) {
  const router = useRouter();

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();
    router.push(`/${lang}`);
    router.refresh();
  }

  return <button onClick={handleLogout}>{label}</button>;
}