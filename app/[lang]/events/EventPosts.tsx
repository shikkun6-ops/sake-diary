import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

type EventPostsProps = {
  eventId: string;
  lang: string;
  dict: {
    title: string;
    loadError: string;
    empty: string;
    author: string;
    participant: string;
    sakeUnset: string;
    rating: string;
    unrated: string;
    aroma: string;
    taste: string;
    memo: string;
    wantAgain: string;
    yes: string;
    no: string;
  };
};

export default async function EventPosts({ eventId, lang, dict }: EventPostsProps) {
  const supabase = await createSupabaseServerClient();

  const { data: notes, error } = await supabase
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
      is_public,
      sakes (
        id,
        name,
        type_label,
        breweries (
          id,
          name
        )
      ),
      profiles (
        id,
        display_name
      )
    `)
    .eq("event_id", eventId)
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Event posts error:", error);

    return (
      <section style={{ marginTop: 40 }}>
        <h2>{dict.title}</h2>
        <p>{dict.loadError}</p>
      </section>
    );
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2>{dict.title}</h2>

      {!notes || notes.length === 0 ? (
        <p>{dict.empty}</p>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {notes.map((note) => {
            const sake = Array.isArray(note.sakes)
              ? note.sakes[0]
              : note.sakes;

            const profile = Array.isArray(note.profiles)
              ? note.profiles[0]
              : note.profiles;

            const brewery = Array.isArray(sake?.breweries)
              ? sake?.breweries[0]
              : sake?.breweries;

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
                <p style={{ margin: "0 0 8px", color: "#666" }}>
                  {dict.author}：{profile?.display_name ?? dict.participant}
                </p>

                <h3 style={{ margin: "0 0 4px" }}>
                  <Link href={`/${lang}/posts/${note.id}`}>
                    {sake?.name ?? dict.sakeUnset}
                  </Link>
                </h3>

                <p style={{ color: "#666", marginTop: 0 }}>
                  {brewery?.name ? `${brewery.name} ／ ` : ""}
                  {sake?.type_label ?? ""}
                </p>

                <p>
                  <strong>{dict.rating}：</strong>
                  {note.rating ? "★".repeat(note.rating) : dict.unrated}
                </p>

                {note.aroma_note && (
                  <p>
                    <strong>{dict.aroma}：</strong>
                    {note.aroma_note}
                  </p>
                )}

                {note.taste_note && (
                  <p>
                    <strong>{dict.taste}：</strong>
                    {note.taste_note}
                  </p>
                )}

                {note.memo && (
                  <p style={{ whiteSpace: "pre-wrap" }}>
                    <strong>{dict.memo}：</strong>
                    {note.memo}
                  </p>
                )}

                <p>
                  <strong>{dict.wantAgain}：</strong>
                  {note.want_to_drink_again ? dict.yes : dict.no}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}