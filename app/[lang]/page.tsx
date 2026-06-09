import Link from "next/link";
import Image from "next/image";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import type { LangPageProps } from "@/lib/types";
import UserStatus from "@/components/UserStatus";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";
import styles from "./top.module.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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

  return new Intl.DateTimeFormat(localeMap[lang] ?? "en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

function formatTodayJa() {
  const today = new Date();

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(today);
}

export default async function Home({ params }: LangPageProps) {
  const { lang } = await params;
  const d = getDict(lang);

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: latestEventData } = await supabase
    .from("events")
    .select("id, title, venue, event_date, description, is_public")
    .eq("is_public", true)
    .order("event_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  const latestEvent = latestEventData as EventListRow | null;

  let myPostCount = 0;

  if (user) {
    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const startOfTomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );

    const { count } = await supabase
      .from("tasting_notes")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", user.id)
      .gte("created_at", startOfToday.toISOString())
      .lt("created_at", startOfTomorrow.toISOString());

    myPostCount = count ?? 0;
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <Image
              src="/images/logo.png"
              alt="Sake Diary"
              className={styles.logo}
              width={100}
              height={100}
            />
          </div>

          <div className={styles.authArea}>
            <UserStatus lang={lang} dict={d.userStatus} />
          </div>
        </header>

        <section className={styles.hero}>

          {latestEvent ? (
            <div className={styles.list}>
              <Link
                href={`/${lang}/events/${latestEvent.id}`}
                prefetch={false}
                className={styles.card}
              >
                <div className={styles.date}>
                  {formatEventDate(
                    latestEvent.event_date,
                    lang,
                    d.eventsPage.noDate
                  )}
                </div>

                <h2 className={styles.cardTitle}>{latestEvent.title}</h2>

                {latestEvent.venue && (
                  <div className={styles.venue}>{latestEvent.venue}</div>
                )}

                {latestEvent.description && (
                  <p className={styles.desc}>
                    {latestEvent.description.length > 80
                      ? `${latestEvent.description.slice(0, 80)}…`
                      : latestEvent.description}
                  </p>
                )}
              </Link>
            </div>
          ) : (
            <Link
              href={`/${lang}/events`}
              prefetch={false}
              className={styles.emptyEventCard}
            >
              <span>Events</span>
              <strong>{d.eventsPage.empty}</strong>
            </Link>
          )}

          <div className={styles.statusRow}>
            <div className={styles.todayCard}>
              <p className={styles.todayCaption}>{formatTodayJa()}</p>
            </div>

            <Link
              href={`/${lang}/posts`}
              prefetch={false}
              className={styles.countCircle}
            >
              <span className={styles.countNumber}>
                {user ? myPostCount : "-"}
              </span>

              <span className={styles.countLabel}>
                {user ? "my posts" : "guest"}
              </span>
            </Link>
          </div>
        </section>
      </div>

      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}