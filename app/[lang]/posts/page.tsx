import PostsClient from "@/components/posts/PostsClient";
import { getDict } from "@/lib/locales";

type PostsPageProps = {
  params: Promise<{
    lang: string;
  }>;
};

export default async function PostsPage({
  params,
}: PostsPageProps) {
  const { lang } = await params;
  const d = getDict(lang);

  return (
    <PostsClient lang={lang} dict={d} />
  );
}