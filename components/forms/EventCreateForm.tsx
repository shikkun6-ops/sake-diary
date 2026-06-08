"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function EventCreateForm() {
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    const {
      data: { session },
      error: sessionError,
    } = await supabaseBrowser.auth.getSession();

    if (sessionError || !session?.user) {
      setMessage("ログインが必要です。");
      setSaving(false);
      return;
    }

    const { error } = await supabaseBrowser.from("events").insert({
      title,
      venue: venue || null,
      event_date: eventDate,
      description: description || null,
      is_public: isPublic,
      created_by: session.user.id,
    });

    if (error) {
      console.error("create event error:", error);
      setMessage("イベント作成に失敗しました。");
    } else {
      setTitle("");
      setVenue("");
      setEventDate("");
      setDescription("");
      setIsPublic(true);
      setMessage("イベントを作成しました。");
    }

    setSaving(false);
  };

  return (
    <div
      style={{
        maxWidth: "640px",
        margin: "24px auto",
        padding: "16px",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>試飲会を作成</h2>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>イベント名</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder="春の日本酒試飲会"
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>会場</label>
        <input
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder="○○ラウンジ"
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>開催日</label>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>説明</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          style={{ width: "100%", padding: "8px" }}
          placeholder="本日のラインナップやテーマ"
        />
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label>
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          公開イベントにする
        </label>
      </div>

      <button onClick={handleSave} disabled={saving || !title || !eventDate}>
        {saving ? "保存中..." : "試飲会を作成"}
      </button>

      {message ? <p style={{ marginTop: "12px" }}>{message}</p> : null}
    </div>
  );
}