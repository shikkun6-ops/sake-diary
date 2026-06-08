import { notFound } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient }
  from "@/lib/supabaseServer";
import TastingNoteForm from "@/components/forms/TastingNoteForm";
import BreadcrumbNav from "@/components/navigation/BreadcrumbNav";
import styles from "./sakeDetail.module.css";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

function tValue(
  map: Record<string, string> | undefined,
  value: string | number | null | undefined
) {
  if (value === null || value === undefined || value === "") return "—";
  return map?.[String(value)] ?? String(value);
}

type LearnLinkRow = {
  learn_terms:
    | {
        slug: string;
        category: string;
        learn_term_translations:
          | {
              title: string;
              summary: string;
            }[]
          | {
              title: string;
              summary: string;
            };
      }
    | {
        slug: string;
        category: string;
        learn_term_translations: {
          title: string;
          summary: string;
        }[];
      }[];
};

function getLearnTerm(item: LearnLinkRow) {
  if (Array.isArray(item.learn_terms)) {
    return item.learn_terms[0] ?? null;
  }

  return item.learn_terms;
}

type TastingNoteRow = {
  id?: string;
  aroma_note: string | null;
  taste_note: string | null;
  memo: string | null;
  rating: number | null;
  want_to_drink_again: boolean | null;
};

type SakeDetailPageProps = {
  params: Promise<{
    lang: string;
    id: string;
  }>;
  searchParams?: Promise<{
    eventId?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function SakeDetailPage({
  params,
  searchParams,
}: SakeDetailPageProps) {
  const supabase =
      await createSupabaseServerClient();
  const { lang, id: sakeId } = await params;
  const query = await searchParams;

  const eventId = query?.eventId ?? null;

  const d = getDict(lang);
  const sp = d.sakeProfile;

  const { data: sake, error } = await supabase
    .from("sakes")
    .select(`
      *,
      breweries (
        id,
        name
      )
    `)
    .eq("id", sakeId)
    .single();

  if (error || !sake) {
    console.error("load sake error:", error);
    notFound();
  }

  const { data: learnLinksData } = await supabase
    .from("sake_learn_terms")
    .select(`
      learn_terms (
        slug,
        category,
        learn_term_translations (
          title,
          summary
        )
      )
    `)
    .eq("sake_id", sake.id)
    .eq("learn_terms.learn_term_translations.lang", lang);

  const learnLinks = (learnLinksData ?? []) as LearnLinkRow[];

  const {
  data: { user },
} = await supabase.auth.getUser();

let tasting: TastingNoteRow | null = null;

if (user) {
  let noteQuery = supabase
    .from("tasting_notes")
    .select("*")
    .eq("user_id", user.id)
    .eq("sake_id", sakeId);

  if (eventId) {
    noteQuery = noteQuery.eq("event_id", eventId);
  } else {
    noteQuery = noteQuery.is("event_id", null);
  }

  const { data: note, error: noteError } = await noteQuery.maybeSingle();

  if (noteError) {
    console.error("load tasting note error:", noteError);
  }

  tasting = note as TastingNoteRow | null;
}

  const infoItems = [
  sake.rice
    ? `${sp.labels.rice}: ${tValue(
        sp.riceLabels,
        sake.rice
      )}`
    : null,

  sake.polishing_ratio
    ? `${sp.labels.polishing_ratio}: ${sake.polishing_ratio}%`
    : null,

  sake.alcohol
    ? `${sp.labels.alcohol}: ${sake.alcohol}%`
    : null,

  sake.sake_meter_value
    ? `${sp.labels.sake_meter_value}: ${sake.sake_meter_value}`
    : null,

  sake.acidity
    ? `${sp.labels.acidity}: ${sake.acidity}`
    : null,

  sake.amino_acid
    ? `${sp.labels.amino_acid}: ${sake.amino_acid}`
    : null,

  sake.yeast
    ? `${sp.labels.yeast}: ${tValue(
        sp.yeastLabels,
        sake.yeast
      )}`
    : null,
].filter(Boolean);

  return (
    <main className={styles.page}>
      <BreadcrumbNav lang={lang} />

      <header className={styles.header}>
        <h1 className={styles.title}>
          {sake.name}
        </h1>

        {sake.type_label && (
          <p className={styles.type}>
            {tValue(sp.typeLabels, sake.type_label)}
          </p>
        )}
        {sake.breweries?.id ? (
          <Link
           href={`/breweries/${sake.breweries.id}`}
            className={styles.breweryNameLink}
        >
            {sake.breweries.name}
          </Link>
        ) : null}
      </header>

      <section className={styles.section}>
        {infoItems.length > 0 ? (
          <p className={styles.sakeInfoLine}>
            {infoItems.join(" / ")}
          </p>
          ) : (
          <p>—</p>
        )}

        {sake.description ? (
          <p className={styles.description}>
            {sake.description}
          </p>
        ) : null}

        {sake.label_image_url ? (
          <p className={styles.imageUrlLine}>
            <a
              href={sake.label_image_url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.imageUrlLink}
          >
            ⇒画像を見る(あなたの保存した画像)⇒See image (the one you saved)
            </a>
          </p>
        ) : null}
      </section>

      {learnLinks.length > 0 && (
        <section className={styles.learnSection}>
          <h2 className={styles.sectionTitle}>
            {d.sakeDetail.learnTitle}
          </h2>

          <div className={styles.learnList}>
            {learnLinks.map((item, index) => {
              const term = getLearnTerm(item);
              const translation = Array.isArray(
                term.learn_term_translations)
                ? term.learn_term_translations[0]
                : term.learn_term_translations;

              if (!term || !translation) return null;

              return (
                <Link
                  key={`${term.slug}-${index}`}
                  href={`/${lang}/learn/${term.slug}`}
                  className={styles.learnCard}
                >
                  <span className={styles.learnCategory}>
                    {term.category}
                  </span>

                  <strong className={styles.learnTitle}>
                    {translation.title}
                  </strong>

                  <span className={styles.learnSummary}>
                    {translation.summary}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>
          {d.sakeDetail.tastingNoteTitle}
        </h2>

          <TastingNoteForm
            sakeId={sakeId}
            eventId={eventId ?? undefined}
            initialData={tasting}
            dict={d.tastingNoteForm}
          />
      </section>

      {eventId && (
        <div className={styles.footer}>
          <Link
            href={`/${lang}/events/${eventId}`}
            className={styles.back}
          >
            {d.sakeDetail.backToEvent}
          </Link>
        </div>
      )}

      <FixedNav
        lang={lang}
        dict={d.fixedNav}
      />
    </main>
  );
}