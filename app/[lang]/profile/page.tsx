import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import ProfileForm from "./ProfileForm";
import Link from "next/link";

type ProfilePageProps = {
  params: Promise<{
    lang: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { lang } = await params;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", user.id)
    .single();

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "0 auto" }}>
      <h1>プロフィール</h1>

      <p>ログイン中：{user.email}</p>

      <ProfileForm
        userId={user.id}
        initialDisplayName={profile?.display_name ?? ""}
      />

      <p style={{ marginTop: 24 }}>
        <Link href={`/${lang}/logout`}>
          ログアウト
        </Link>
      </p>
    </main>
  );
}