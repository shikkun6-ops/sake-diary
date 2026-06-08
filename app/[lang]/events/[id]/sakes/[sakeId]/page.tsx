import { createClient } from "@/lib/supabaseServer";
import type { EventSakePageProps } from "@/lib/types";
import UserStatus from "@/components/UserStatus";
import TastingNoteForm, {
  type TastingNoteRow,
} from "@/components/forms/TastingNoteForm";
import Link from "next/link";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";
import { notFound } from "next/navigation";

function tValue(
  map: Record<string, string> | undefined,
  value: string | number | null | undefined
) {
  if (value === null || value === undefined || value === "") return "—";
  return map?.[String(value)] ?? String(value);
}

export default async function EventSakePage({
  params,
}: EventSakePageProps) {
  const { lang, id, sakeId } = await params;
  const eventId = id;

  const d = getDict(lang);
  const sp = d.sakeProfile;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sake, error: sakeError } = await supabase
    .from("sakes")
    .select(
      `
      *,
      breweries (
        id,
        name
      )
    `
    )
    .eq("id", sakeId)
    .single();

  if (sakeError || !sake) {
    notFound();
  }

  const { data: note } = user
    ? await supabase
        .from("tasting_notes")
        .select("*")
        .eq("user_id", user.id)
        .eq("event_id", eventId)
        .eq("sake_id", sakeId)
        .maybeSingle()
    : { data: null };

  const tasting = note as TastingNoteRow | null;

  const rows = [
    [sp.labels.name, sake.name],
    [sp.labels.type_label, tValue(sp.typeLabels, sake.type_label)],
    [sp.labels.brewery, sake.breweries?.name],
    [sp.labels.rice, tValue(sp.riceLabels, sake.rice)],
    [
      sp.labels.polishing_ratio,
      sake.polishing_ratio ? `${sake.polishing_ratio}%` : "—",
    ],
    [sp.labels.alcohol, sake.alcohol ? `${sake.alcohol}%` : "—"],
    [sp.labels.sake_meter_value, sake.sake_meter_value],
    [sp.labels.acidity, sake.acidity],
    [sp.labels.amino_acid, sake.amino_acid],
    [sp.labels.yeast, tValue(sp.yeastLabels, sake.yeast)],
    [sp.labels.description, sake.description],
  ];

  return (
    <main style={{ padding: 24, paddingBottom: 72 }}>
      <UserStatus lang={lang} dict={d.userStatus} />

      <section style={{ marginTop: 24, marginBottom: 32 }}>
        <p style={{ marginBottom: 8 }}>
          <Link href={`/${lang}/events/${eventId}`}>← Events</Link>
        </p>

        <h1 style={{ marginBottom: 8 }}>{sake.name}</h1>

        {sake.breweries?.name ? (
          <p style={{ color: "#666", marginTop: 0 }}>
            {sake.breweries.name}
          </p>
        ) : null}

        <dl
          style={{
            marginTop: 24,
            display: "grid",
            gap: 12,
          }}
        >
          {rows.map(([label, value]) => (
            <div
              key={String(label)}
              style={{
                padding: "12px 0",
                borderBottom: "1px solid #e5e5e5",
              }}
            >
              <dt
                style={{
                  fontSize: 13,
                  color: "#666",
                  marginBottom: 4,
                }}
              >
                {label}
              </dt>
              <dd
                style={{
                  margin: 0,
                  fontSize: 16,
                  lineHeight: 1.7,
                }}
              >
                {value || "—"}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {!user ? (
        <div
          style={{
            padding: "16px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            marginTop: 16,
          }}
        >
          <p>{d.tastingNoteForm.loginRequiredTitle}</p>
          <p style={{ color: "#666", fontSize: 14 }}>
            {d.tastingNoteForm.loginRequiredLead}
          </p>
          <Link
            href={`/${lang}/login?redirectTo=${encodeURIComponent(
              `/${lang}/events/${eventId}/sakes/${sakeId}`
            )}`}
          >
            {d.tastingNoteForm.loginButton}
          </Link>
        </div>
      ) : (
        <TastingNoteForm
          key={`${eventId}-${sakeId}-${tasting?.id ?? "new"}`}
          eventId={eventId}
          sakeId={sakeId}
          initialData={tasting}
          dict={d.tastingNoteForm}
        />
      )}

      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}