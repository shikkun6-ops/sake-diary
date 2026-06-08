import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabaseServer";
import styles from "./brewery.module.css";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

type BreweryPageProps = {
  params: Promise<{
    breweryid: string;
  }>;
  searchParams?: Promise<{
    lang?: string;
    eventId?: string;
  }>;
};

type SakeRow = {
  id: string;
  name: string;
  type_label: string | null;
  description: string | null;
};

export default async function BreweryPage({ 
  params, searchParams }: BreweryPageProps) {
  const { breweryid } = await params;
  const sp = await searchParams;
  const lang = sp?.lang ?? "ja";
  const eventId = sp?.eventId ?? null;

  const supabase = await createClient();

  const { data: brewery, error: breweryError } = await supabase
    .from("breweries")
    .select("id, name, postal_code, address, toji_name, website_url")
    .eq("id", breweryid)
    .single();

  if (breweryError || !brewery) {
    notFound();
  }

  const { data: sakes, error: sakesError } = await supabase
    .from("sakes")
    .select("id, name, type_label, description")
    .eq("brewery_id", brewery.id)
    .order("name", { ascending: true });

  if (sakesError) {
    console.error("sakesError:", sakesError);
  }

  const sakeList = (sakes ?? []) as SakeRow[];
  const d = getDict(lang);

  return (
    <main className={styles.container}>
      <div className={styles.backArea}>
        <Link
          href={
            eventId
              ? `/${lang}/events/${eventId}`
              : `/${lang}/events`
        }
        className={styles.backLink}
        >
        {eventId
          ? d.breweryPage.backToEvent
          : d.breweryPage.backToEvents}
        </Link>
      </div>

      <section className={styles.hero}>
        <p className={styles.kicker}>Brewery</p>
        <h1 className={styles.title}>{brewery.name}</h1>

         {brewery.postal_code ? (
          <p className={styles.address}>〒{brewery.postal_code}</p>
        ) : null}

        {brewery.address ? (
          <p className={styles.address}>{brewery.address}</p>
        ) : (
          <p className={styles.muted}>{d.breweryPage.addressUnset}</p>
        )}

        {brewery.toji_name ? (
          <p className={styles.address}>
            {d.breweryPage.toji}：{brewery.toji_name}</p>
        ) : null}

        {brewery.website_url ? (
          <p className={styles.urlArea}>
            <a
              href={brewery.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.urlLink}
            >
              {d.breweryPage.officialSite}
            </a>
          </p>
        ) : null}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>
          {d.breweryPage.sakeListTitle}</h2>

         {sakeList.length === 0 ? (
          <p className={styles.muted}>
            {d.breweryPage.noSakes}
          </p>
        ) : (
          <div className={styles.sakeList}>
            {sakeList.map((sake: SakeRow) => (
              <Link
                key={sake.id}
                href={`/${lang}/sakes/${sake.id}`}
                className={styles.sakeCard}
              >
                <div>
                  <h3 className={styles.sakeName}>{sake.name}</h3>
                  {sake.type_label ? (
                    <p className={styles.typeLabel}>{sake.type_label}</p>
                  ) : null}
                  {sake.description ? (
                    <p className={styles.description}>{sake.description}</p>
                  ) : null}
                </div>
                <span className={styles.arrow}>→</span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}