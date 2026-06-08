import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabaseServer";
import styles from "./learn.module.css";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

const LANGS = ["ja", "en", "zh-TW", "ko"] as const;
type Lang = (typeof LANGS)[number];

function isLang(value: string): value is Lang {
  return LANGS.includes(value as Lang);
}

type LearnTerm = {
  slug: string;
  category: string;
  tags: string[] | null;
  display_order: number;
};

type LearnRow = {
  id: string;
  title: string;
  summary: string;
  body: string;
  search_keywords: string[] | null;
  learn_terms: LearnTerm | LearnTerm[];
};

function getTerm(row: LearnRow): LearnTerm | null {
  if (Array.isArray(row.learn_terms)) {
    return row.learn_terms[0] ?? null;
  }

  return row.learn_terms ?? null;
}

const categories = [
  "all",
  "tokutei",
  "yeast",
  "moto",
  "pressing",
  "filtration",
  "pasteurization",
  "seasonal",
  "rice",
  "basic",
] as const;

type CategoryKey = (typeof categories)[number];

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams?: Promise<{
    q?: string;
    category?: string;
  }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const d = getDict(lang);
  const t = d.learnPage;
  const labels = d.learnCategoryLabels;
  const sp = await searchParams;
  const q = sp?.q?.trim() ?? "";
  const normalizedQ = q.toLowerCase();
  const category = sp?.category ?? "all";

  const supabase = await createClient();

  let query = supabase
    .from("learn_term_translations")
    .select(
      `
      id,
      title,
      summary,
      body,
      search_keywords,
      learn_terms!inner (
        slug,
        category,
        tags,
        display_order
      )
    `
    )
    .eq("lang", lang)
    .eq("learn_terms.is_published", true);

  if (category !== "all") {
    query = query.eq("learn_terms.category", category);
  }

  const { data, error } = await query;
  console.log(JSON.stringify(data, null, 2));

  const rawRows = ((data ?? []) as LearnRow[]).sort((a, b) => {
    const aTerm = getTerm(a);
    const bTerm = getTerm(b);

    return (
      (aTerm?.display_order ?? 999) -
      (bTerm?.display_order ?? 999)
    );
  });

  const hasSearch = q.length > 0;
  const hasCategory = category !== "all";

const rows =
  hasSearch || hasCategory
    ? rawRows.filter((row) => {
        const term = Array.isArray(row.learn_terms)
          ? row.learn_terms[0]
          : row.learn_terms;

        if (!term) return false;

        if (hasSearch) {
          const targets = [
            row.title,
            row.summary,
            row.body,
            term.category,
            ...(row.search_keywords ?? []),
            ...(term.tags ?? []),
          ]
            .join(" ")
            .toLowerCase();

          return targets.includes(normalizedQ);
        }

        return true;
      })
    : [];

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <p className={styles.kicker}>Sake Diary</p>
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.lead}>{t.lead}</p>
      </header>

      <form className={styles.searchBox}>
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t.searchPlaceholder}
          className={styles.searchInput}
        />

        {q && (
          <Link href={`/${lang}/learn`} className={styles.clearSearch}>
            {t.clearSearch}
          </Link>
        )}

        {category !== "all" && (
          <input type="hidden" name="category" value={category} />
        )}

        <button type="submit" className={styles.searchButton}>
          {t.searchButton}
        </button>
      </form>

      <nav className={styles.categoryNav}>
        {categories.map((cat) => {
          const categoryMap: Record<CategoryKey, string> = {
            all: labels.all,
            tokutei: labels.tokutei,
            yeast: labels.yeast,
            moto: labels.moto,
            pressing: labels.pressing,
            filtration: labels.filtration,
            pasteurization: labels.pasteurization,
            seasonal: labels.seasonal,
            rice: labels.rice,
            basic: labels.basic,
        };

          const label = categoryMap[cat];

          const href =
            cat === "all"
              ? q
                ? `/${lang}/learn?q=${encodeURIComponent(q)}`
                : `/${lang}/learn`
              : `/${lang}/learn?category=${encodeURIComponent(cat)}${
                  q ? `&q=${encodeURIComponent(q)}` : ""
                }`;

          return (
            <Link
              key={cat}
              href={href}
              className={
                category === cat ? styles.categoryActive : styles.category
              }
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {error && (
        <p className={styles.error}>
          {t.error}
          {error.message}
        </p>
      )}

      {!error && rows.length === 0 && (
        <p className={styles.empty}>{t.empty}</p>
      )}

      <section className={styles.grid}>
        {rows.map((row) => {
          const term = getTerm(row);
          if (!term) return null;

          return (
            <Link
              key={row.id}
              href={`/${lang}/learn/${term.slug}`}
              className={styles.card}
            >
              <div className={styles.cardHeader}>
                <span className={styles.categoryLabel}>
                  {term.category}
                </span>
              </div>

              <h2 className={styles.cardTitle}>{row.title}</h2>
              <p className={styles.cardSummary}>{row.summary}</p>

              {term.tags && term.tags.length > 0 && (
                <div className={styles.tags}>
                  {term.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className={styles.tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          );
        })}
      </section>

      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}