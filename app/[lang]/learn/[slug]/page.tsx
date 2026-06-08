import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabaseServer";
import styles from "./learnDetail.module.css";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";


type Term = {
  id: string;
  slug: string;
  category: string;
  tags: string[] | null;
  related_slugs: string[] | null;
};

type Translation = {
  title: string;
  summary: string;
  body: string;
  search_keywords: string[] | null;
};

type RelatedTerm = {
  slug: string;
  category: string;
  learn_term_translations: {
    title: string;
  }[];
};

export default async function LearnDetailPage({
  params,
}: {
  params: Promise<{
  lang: string;
  slug: string;
}>;
}) {
  const { lang, slug } = await params;
  const d = getDict(lang);
  const supabase = await createClient();

  const { data: term, error: termError } = await supabase
    .from("learn_terms")
    .select("id, slug, category, tags, related_slugs")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (termError || !term) {
    console.error("learn_terms error:", termError);
    notFound();
  }

  const learnTerm = term as Term;

  const { data: translation, error: translationError } = await supabase
    .from("learn_term_translations")
    .select("title, summary, body, search_keywords")
    .eq("term_id", learnTerm.id)
    .eq("lang", lang)
    .maybeSingle();

  if (translationError || !translation) {
    console.error("learn_term_translations error:", translationError);
    notFound();
  }

  const row = translation as Translation;

  let relatedTerms: RelatedTerm[] = [];

  if (learnTerm.related_slugs && learnTerm.related_slugs.length > 0) {
    const { data: relatedData } = await supabase
      .from("learn_terms")
      .select(
        `
        slug,
        category,
        learn_term_translations!inner (
          title
        )
      `
      )
      .in("slug", learnTerm.related_slugs)
      .eq("learn_term_translations.lang", lang)
      .eq("is_published", true);

    relatedTerms = (relatedData ?? []) as RelatedTerm[];
  }

  return (
    <main className={styles.container}>
      <FixedNav lang={lang} dict={d.fixedNav} />
      <Link href={`/${lang}/learn`} className={styles.backLink}>
        ← Learn一覧へ戻る
      </Link>

      <article className={styles.article}>
        <header className={styles.header}>
          <span className={styles.category}>{learnTerm.category}</span>
          <h1 className={styles.title}>{row.title}</h1>
          <p className={styles.summary}>{row.summary}</p>
        </header>

        {learnTerm.tags && learnTerm.tags.length > 0 && (
          <div className={styles.tags}>
            {learnTerm.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                #{tag}
              </span>
            ))}
          </div>
        )}

        <section className={styles.bodySection}>
          {row.body.split("\n").map((line, index) => (
            <p key={index} className={styles.body}>
              {line}
            </p>
          ))}
        </section>

        {row.search_keywords && row.search_keywords.length > 0 && (
          <section className={styles.keywordSection}>
            <h2 className={styles.subTitle}>関連キーワード</h2>
            <div className={styles.keywords}>
              {row.search_keywords.map((keyword) => (
                <span key={keyword} className={styles.keyword}>
                  {keyword}
                </span>
              ))}
            </div>
          </section>
        )}

        {relatedTerms.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.subTitle}>関連する基本知識</h2>

            <div className={styles.relatedGrid}>
              {relatedTerms.map((related) => {
                const t = related.learn_term_translations[0];
                if (!t) return null;

                return (
                  <Link
                    key={related.slug}
                    href={`/${lang}/learn/${related.slug}`}
                    className={styles.relatedCard}
                  >
                    <span className={styles.relatedCategory}>
                      {related.category}
                    </span>
                    <h3 className={styles.relatedTitle}>{t.title}</h3>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}