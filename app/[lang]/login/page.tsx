import LoginForm from "@/components/forms/LoginForm";
import { getDict } from "@/lib/locales";

type LoginPageProps = {
  params: Promise<{
    lang: string;
  }>;
  searchParams?: Promise<{
    redirectTo?: string;
  }>;
};

export default async function LoginPage({
  params,
  searchParams,
}: LoginPageProps) {
  const { lang } = await params;
  const d = getDict(lang);
  const query = await searchParams;
  const redirectTo = query?.redirectTo || `/${lang}`;

  return (
    <main style={{ padding: 24, maxWidth: 520, margin: "0 auto" }}>
      <h1>{d.login.title}</h1>

      <p>
        {d.login.lead}
      </p>

      <LoginForm
        redirectTo={redirectTo}
        dict={d.loginForm}
      />
    </main>
  );
}