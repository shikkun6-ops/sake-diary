import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import BreadcrumbNav from "@/components/navigation/BreadcrumbNav";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

type PostDetailPageProps = {
  params: Promise<{
    lang: string;
    id: string;
  }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PostDetailPage({
  params,
}: PostDetailPageProps) {
  const { lang, id } = await params;

  const supabase = await createSupabaseServerClient();
  const d = getDict(lang);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/${lang}/login?redirectTo=${encodeURIComponent(
        `/${lang}/posts/${id}`
      )}`
    );
  }

  const { data: note, error } = await supabase
    .from("tasting_notes")
    .select(`
      id,
      user_id,
      rating,
      aroma_note,
      taste_note,
      memo,
      want_to_drink_again,
      created_at,
      event_id,
      sake_id,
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
          id,
          name,
          address
        )
      )
    `)
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !note) {
    notFound();
  }

  const event = Array.isArray(note.events)
    ? note.events[0] ?? null
    : note.events ?? null;

  const sake = Array.isArray(note.sakes)
    ? note.sakes[0] ?? null
    : note.sakes ?? null;

  const brewery = sake
    ? Array.isArray(sake.breweries)
      ? sake.breweries[0] ?? null
      : sake.breweries ?? null
    : null;

  return (
    <main style={{ padding: "24px", maxWidth: 820, margin: "0 auto" }}>
      <BreadcrumbNav lang={lang} showEvents={false} />

      <p style={{ marginBottom: 16 }}>
        <Link href={`/${lang}/posts`}>{d.postDetail.backToPosts}</Link>
      </p>

      <article
        style={{
          border: "1px solid #ddd",
          borderRadius: 16,
          padding: 24,
          background: "#fff",
        }}
      >
        <h1 style={{ marginBottom: 8 }}>
          {sake?.name ?? d.postDetail.sakeNameUnset}
        </h1>

        <p style={{ color: "#666", marginTop: 0 }}>
          {brewery?.name ? `${brewery.name} ／ ` : ""}
          {sake?.type_label ?? ""}
        </p>

        {event?.title && (
          <section style={{ marginTop: 24 }}>
            <h2>{d.postDetail.event}</h2>
            <p>
              <Link href={`/${lang}/events/${event.id}`}>{event.title}</Link>
            </p>
            {event.event_date && <p>{event.event_date}</p>}
          </section>
        )}

        <section style={{ marginTop: 24 }}>
          <h2>{d.postDetail.rating}</h2>
          <p style={{ fontSize: 24 }}>
            {note.rating ? "★".repeat(note.rating) : d.postDetail.unrated}
          </p>
        </section>

        <section style={{ marginTop: 24 }}>
          <h2>{d.postDetail.tastingMemo}</h2>

          <div style={{ display: "grid", gap: 12 }}>
            <div>
              <strong>{d.postDetail.aroma}</strong>
              <p>{note.aroma_note || d.postDetail.empty}</p>
            </div>

            <div>
              <strong>{d.postDetail.taste}</strong>
              <p>{note.taste_note || d.postDetail.empty}</p>
            </div>

            <div>
              <strong>{d.postDetail.memo}</strong>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {note.memo || d.postDetail.empty}
              </p>
            </div>

            <div>
              <strong>{d.postDetail.wantToDrinkAgain}</strong>
              <p>{note.want_to_drink_again ? d.postDetail.yes : d.postDetail.no}</p>
            </div>
          </div>
        </section>

        {brewery && (
          <section style={{ marginTop: 24 }}>
            <h2>{d.postDetail.brewery}</h2>
            <p>{brewery.name}</p>
            {brewery.address && <p>{brewery.address}</p>}
          </section>
        )}

        <p style={{ marginTop: 32, color: "#888", fontSize: 14 }}>
          {d.postDetail.recordedAt}：
          {new Date(note.created_at).toLocaleDateString(lang)}
        </p>
      </article>
      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}