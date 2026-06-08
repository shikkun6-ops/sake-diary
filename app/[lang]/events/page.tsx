import Link from "next/link";
import { createClient } from "@/lib/supabaseServer";
import styles from "./events.module.css";
import BreadcrumbNav from "@/components/navigation/BreadcrumbNav";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";
import type { LangPageProps } from "@/lib/types";

type EventListRow = {
  id: string;
  title: string;
  venue: string | null;
  event_date: string | null;
  description: string | null;
  is_public: boolean | null;
};

function formatEventDate(
  value: string | null,
  lang: string,
  noDate: string
) {
  if (!value) return noDate;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const localeMap: Record<string, string> = {
    ja: "ja-JP",
    en: "en-US",
    ko: "ko-KR",
    "zh-TW": "zh-TW",
  };

  return new Intl.DateTimeFormat(
    localeMap[lang] ?? "en-US",
    {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }
  ).format(date);
}

export default async function EventsPage({
  params,
}: LangPageProps) {
  const { lang } = await params;

  const d = getDict(lang);

  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title, venue, event_date, description, is_public"
    )
    .eq("is_public", true)
    .order("event_date", { ascending: false });

  const events = (data ?? []) as EventListRow[];

  return (
    <main className={styles.page}>
      <FixedNav
        lang={lang}
        dict={d.fixedNav}
      />

      <BreadcrumbNav lang={lang} />

      <header className={styles.header}>
        <h1 className={styles.title}>
          {d.eventsPage.title}
        </h1>

        <p className={styles.lead}>
          {d.eventsPage.lead}
        </p>
      </header>

      {events.length === 0 ? (
        <div className={styles.empty}>
          {d.eventsPage.empty}
        </div>
      ) : (
        <div className={styles.list}>
          {events.map((event) => (
            <Link
              key={event.id}
              href={`/${lang}/events/${event.id}`}
              className={styles.card}
            >
              <div className={styles.date}>
                {formatEventDate(
                  event.event_date,
                  lang,
                  d.eventsPage.noDate
                )}
              </div>

              <h2 className={styles.cardTitle}>
                {event.title}
              </h2>

              {event.venue && (
                <div className={styles.venue}>
                  {event.venue}
                </div>
              )}

              {event.description && (
                <p className={styles.desc}>
                  {event.description.length > 80
                    ? `${event.description.slice(0, 80)}…`
                    : event.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}