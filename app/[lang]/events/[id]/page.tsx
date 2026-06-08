import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabaseServer";
import styles from "./eventDetail.module.css";
import EventPosts from "../EventPosts";
import BreadcrumbNav from "@/components/navigation/BreadcrumbNav";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

type EventRow = {
  id: string;
  title: string;
  venue: string | null;
  event_date: string | null;
  description: string | null;
};

type EventSakeRow = {
  id: string;
  event_id: string;
  sake_id: string;
  serving_order: number | null;
  sommelier_note: string | null;
  sakes: {
    id: string;
    name: string;
    type_label: string | null;
    brewery_id: string | null;
    breweries: {
      id: string;
      name: string;
    } | null;
  } | null;
};

function formatDate(value: string | null) {
  if (!value) return "日付未設定";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

export default async function EventDetailPage({
  params,
}: {
  params:
    | {
        lang: string;
        id: string;
      }
    | Promise<{
        lang: string;
        id: string;
      }>;
}) {
  const { lang, id } = await Promise.resolve(params);
  const d = getDict(lang);
  const supabase = await createClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id, title, venue, event_date, description")
    .eq("id", id)
    .single();

  if (eventError || !event) {
    notFound();
  }

  const { data: eventSakes, error: eventSakesError } = await supabase
  .from("event_sakes")
  .select(`
    id,
    event_id,
    sake_id,
    serving_order,
    sommelier_note,
    sakes (
      id,
      name,
      type_label,
      brewery_id,
      breweries (
        id,
        name
      )
    )
  `)
  .eq("event_id", id)
  .order("serving_order", { ascending: true });

console.log("event id:", id);
console.log("eventSakes:", eventSakes);
console.log("eventSakes error:", eventSakesError);

  const sakes = (eventSakes ?? []) as unknown as EventSakeRow[];
  const eventRow = event as EventRow;

  return (
    <main className={styles.page}>
      <FixedNav lang={lang} dict={d.fixedNav} />
      <BreadcrumbNav 
        lang={lang}
        showEvents={true}/>
      <header className={styles.eventHeader}>
        <p className={styles.date}>{formatDate(eventRow.event_date)}</p>
        <h1 className={styles.title}>{eventRow.title}</h1>

        {eventRow.venue && (
          <p className={styles.venue}>{eventRow.venue}</p>
        )}

        {eventRow.description && (
          <p className={styles.description}>{eventRow.description}</p>
        )}
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Sake List</h2>

        {sakes.length === 0 ? (
          <div className={styles.empty}>
            このイベントには、まだ日本酒が登録されていません。
          </div>
        ) : (
          <div className={styles.sakeList}>
            {sakes.map((row) => {
              const sake = row.sakes;
              if (!sake) return null;

              return (
                <article key={row.id} className={styles.sakeCard}>
                  <Link
                    href={`/${lang}/sakes/${sake.id}?eventId=${eventRow.id}`}
                    className={styles.sakeMain}
                  >
                    <div className={styles.order}>
                      {row.serving_order ?? "-"}
                    </div>

                    <div className={styles.sakeBody}>
                      <h3 className={styles.sakeName}>{sake.name}</h3>

                      {sake.type_label && (
                        <p className={styles.sakeType}>{sake.type_label}</p>
                      )}

                      {sake.breweries && (
                        <p className={styles.breweryName}>
                          {sake.breweries.name}
                        </p>
                      )}

                      {row.sommelier_note && (
                        <p className={styles.note}>
                          {row.sommelier_note}
                        </p>
                      )}
                    </div>
                  </Link>

                  {sake.breweries && (
                    <Link
                      href={`/breweries/${sake.breweries.id}`}
                      className={styles.breweryLink}
                    >
                      Brewery
                    </Link>
                  )}                  
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className={styles.footerNav}>
        <Link href={`/${lang}/events`} className={styles.backLink}>
          ← Events list
        </Link>
      </div>
      <EventPosts
        eventId={id}
        lang={lang}
        dict={d.eventPosts}
      />
    </main>
  );
}