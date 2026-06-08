import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";
import type { LangPageProps } from "@/lib/types";

export default async function MyPage({ params }: LangPageProps) {
  const { lang } = await params;

  const supabase = await createSupabaseServerClient();
  const d = getDict(lang);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main style={{ padding: 24, paddingBottom: 72 }}>
        <h1>{d.myPage.title}</h1>
        <p>{d.myPage.loginRequiredLead}</p>
        <Link href={`/${lang}/events`}>{d.myPage.eventsLink}</Link>

        <FixedNav lang={lang} dict={d.fixedNav} />
      </main>
    );
  }

  const { data: notes, error } = await supabase
    .from("tasting_notes")
    .select(`
      id,
      event_id,
      sake_id,
      rating,
      aroma_note,
      taste_note,
      memo,
      want_to_drink_again,
      tasted_at,
      created_at,
      events (
        id,
        title,
        event_date
      ),
      sakes (
        id,
        name,
        type_label,
        breweries (
          name
        )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("load my notes error:", error);

    return (
      <main style={{ padding: 24, paddingBottom: 72 }}>
        <h1>{d.myPage.title}</h1>
        <p>{d.myPage.loadError}</p>
        <p>{error.message}</p>

        <FixedNav lang={lang} dict={d.fixedNav} />
      </main>
    );
  }

  const { data: mySakes } = await supabase
  .from("sakes")
  .select(`
    id,
    name,
    type_label,
    breweries (
      name
    )
  `)
  .eq("created_by", user.id)
  .order("created_at", { ascending: false });

  return (
    <main
      style={{
        padding: 24,
        paddingBottom: 72,
        maxWidth: 960,
        margin: "0 auto",
      }}
    >
      <h1>{d.myPage.title}</h1>

      <p>
        {d.myPage.loggedIn}：{user.email}
      </p>

      <div style={{ marginBottom: 24 }}>
        <Link href={`/${lang}/events`}>{d.myPage.eventsLink}</Link>
      </div>

      <h2>{d.myPage.savedNotesTitle}</h2>

      {!notes || notes.length === 0 ? (
        <p>{d.myPage.noNotes}</p>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {notes.map((note) => {
            const event = Array.isArray(note.events)
              ? note.events[0] 
              : note.events ;

            const sake = Array.isArray(note.sakes)
              ? note.sakes[0] 
              : note.sakes ;

            const brewery = sake
              ? Array.isArray(sake.breweries)
                ? sake.breweries[0] 
                : sake.breweries
              : null;

            return (
              <article
                key={note.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 12,
                  padding: 16,
                  background: "#fff",
                }}
              >
                <h3 style={{ marginTop: 0 }}>
                  {sake?.name ?? d.myPage.sakeNameUnset}
                </h3>

                <p>
                  {d.myPage.brewery}：
                  {brewery?.name ?? d.myPage.unset}
                </p>

                <p>
                  {d.myPage.event}：
                  {event ? (
                    <Link href={`/${lang}/events/${event.id}`}>
                      {event.title ?? d.myPage.eventDetail}
                    </Link>
                  ) : (
                    d.myPage.unset
                  )}
                </p>

                <p>
                  {d.myPage.rating}：
                  {note.rating ?? d.myPage.unrated}
                </p>

                <p>
                  {d.myPage.aroma}：
                  {note.aroma_note || d.myPage.empty}
                </p>

                <p>
                  {d.myPage.taste}：
                  {note.taste_note || d.myPage.empty}
                </p>

                <p>
                  {d.myPage.wantToDrinkAgain}：
                  {note.want_to_drink_again ? d.myPage.yes : d.myPage.no}
                </p>

                <p>
                  {d.myPage.memo}：
                  {note.memo || d.myPage.empty}
                </p>
              </article>
            );
          })}
        </div>
      )}

      <section style={{ marginTop: 40 }}>
            <h2>自分が登録した銘柄</h2>

        {!mySakes || mySakes.length === 0 ? (
            <p>まだ登録した銘柄はありません。</p>
            ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {mySakes.map((sake) => {
        const brewery = Array.isArray(sake.breweries)
          ? sake.breweries[0]
          : sake.breweries;

        return (
          <article
            key={sake.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: 12,
              padding: 16,
              background: "#fff",
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              <Link href={`/${lang}/sakes/${sake.id}`}>
                {sake.name}
              </Link>
            </h3>

            <p>
              酒蔵：
              {brewery?.name ?? "未設定"}
            </p>

            <p>
              タイプ：
              {sake.type_label || "未設定"}
            </p>
          </article>
          );
          })}
        </div>
      )}
      </section>
      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}