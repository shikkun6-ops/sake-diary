"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export type TastingNoteRow = {
  id?: string;
  user_id?: string | null;
  event_id?: string | null;
  sake_id?: string | null;
  aroma_note?: string | null;
  taste_note?: string | null;
  memo?: string | null;
  rating?: number | null;
  want_to_drink_again?: boolean | null;
  is_public?: boolean | null;
};

export type TastingNoteFormProps = {
  sakeId: string;
  eventId?: string | null;
  initialData?: TastingNoteRow | null;
  dict: {
    checkingLogin: string;
    loginRequiredTitle: string;
    loginRequiredLead: string;
    loginButton: string;
    saveFailedPrefix: string;
    saved: string;
    aroma: string;
    aromaPlaceholder: string;
    taste: string;
    tastePlaceholder: string;
    rating: string;
    wantAgain: string;
    makePublic: string;
    memo: string;
    saving: string;
    save: string;
  };
};

export default function TastingNoteForm({
  
  sakeId,
  eventId = null,
  initialData = null,
  dict
}: TastingNoteFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl =
    searchParams.toString().length > 0
     ? `${pathname}?${searchParams.toString()}`
     : pathname;

  const [userId, setUserId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const [aroma, setAroma] = useState(initialData?.aroma_note ?? "");
  const [taste, setTaste] = useState(initialData?.taste_note ?? "");
  const [memo, setMemo] = useState(initialData?.memo ?? "");
  const [rating, setRating] = useState<number>(initialData?.rating ?? 3);
  const [wantAgain, setWantAgain] = useState<boolean>(
    initialData?.want_to_drink_again ?? false
  );
  const [isPublic, setIsPublic] = useState<boolean>(
    initialData?.is_public ?? false
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkLogin() {
      const {
        data: { user },
      } = await supabaseBrowser.auth.getUser();

      setUserId(user?.id ?? null);
      setIsLoggedIn(!!user);
    }

    checkLogin();

    const {
      data: { subscription },
    } = supabaseBrowser.auth.onAuthStateChange(() => {
      checkLogin();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isLoggedIn === null) {
    return <p>{dict.checkingLogin}</p>;
  }

  if (!isLoggedIn) {
    const loginHref = `/login?redirectTo=${encodeURIComponent(currentUrl)}`;

    return (
      <section
        style={{
          border: "1px solid #ddd",
          borderRadius: 12,
          padding: 16,
          background: "#fafafa",
          display: "grid",
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Tasting Note</h2>

        <p style={{ margin: 0 }}>
          {dict.loginRequiredTitle}
        </p>

        <p style={{ margin: 0, color: "#666", fontSize: 14 }}>
          {dict.loginRequiredLead}
        </p>

        <Link
          href={loginHref}
          style={{
            display: "inline-block",
            textAlign: "center",
            padding: "12px 16px",
            borderRadius: 999,
            background: "#111",
            color: "#fff",
            textDecoration: "none",
          }}
        >
          {dict.loginButton}
        </Link>
      </section>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    if (!userId) {
      setSaving(false);
      router.push(`/login?redirectTo=${encodeURIComponent(currentUrl)}`);
      return;
    }

    const payload = {
      user_id: userId,
      sake_id: sakeId,
      event_id: eventId ?? null,
      aroma_note: aroma.trim() || null,
      taste_note: taste.trim() || null,
      memo: memo.trim() || null,
      rating,
      want_to_drink_again: wantAgain,
      is_public: isPublic,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseBrowser
      .from("tasting_notes")
      .upsert(payload, {
        onConflict: "user_id,event_id,sake_id",
      })
      .select()
      .single();

    setSaving(false);

    if (error) {
      setMessage(`${dict.saveFailedPrefix}: ${error.message}`);
      return;
    }

    if (data) {
      setAroma(data.aroma_note ?? "");
      setTaste(data.taste_note ?? "");
      setMemo(data.memo ?? "");
      setRating(data.rating ?? 3);
      setWantAgain(data.want_to_drink_again ?? false);
      setIsPublic(data.is_public ?? false);
    }

    setMessage(dict.saved);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
      <div>
        <label>{dict.aroma}</label>
        <input  
          value={aroma}
          onChange={(e) => setAroma(e.target.value)}
          placeholder={dict.aromaPlaceholder}
          style={inputStyle}
        />
      </div>

      <div>
        <label>{dict.taste}</label>
        <input
          value={taste}
          onChange={(e) => setTaste(e.target.value)}
          placeholder={dict.tastePlaceholder}
          style={inputStyle}
        />
      </div>

      <div>
        <label>{dict.rating}</label>
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setRating(num)}
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                border: "1px solid #ccc",
                background: rating === num ? "#58b98f" : "#fff",
                color: rating === num ? "#fff" : "#111",
              }}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      <label style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input
          type="checkbox"
          checked={wantAgain}
          onChange={(e) => setWantAgain(e.target.checked)}
        />
        {dict.wantAgain}
      </label>

      <label style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
        />
        {dict.makePublic}
      </label>

      <div>
        <label>{dict.memo}</label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={4}
          style={inputStyle}
        />
      </div>

      <button type="submit" disabled={saving}>
        {saving ? dict.saving : dict.save}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  marginTop: "6px",
  borderRadius: "8px",
  border: "1px solid #ccc",
};