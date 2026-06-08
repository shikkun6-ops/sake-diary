"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Event = {
  id: string;
  title: string;
};

type Sake = {
  id: string;
  name: string;
};

export default function EventSakeAssignForm() {
  const [events, setEvents] = useState<Event[]>([]);
  const [sakes, setSakes] = useState<Sake[]>([]);

  const [eventId, setEventId] = useState("");
  const [sakeId, setSakeId] = useState("");
  const [servingOrder, setServingOrder] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // =========================
  // マスターデータ取得
  // =========================
  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const [{ data: eventData }, { data: sakeData }] = await Promise.all([
        supabaseBrowser.from("events").select("id, title").order("event_date", { ascending: false }),
        supabaseBrowser.from("sakes").select("id, name").order("name"),
      ]);

      setEvents(eventData ?? []);
      setSakes(sakeData ?? []);

      setLoading(false);
    };

    load();
  }, []);

  // =========================
  // 保存
  // =========================
  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    if (!eventId) {
      setMessage("イベントを選択してください");
      setSaving(false);
      return;
    }

    if (!sakeId) {
      setMessage("銘柄を選択してください");
      setSaving(false);
      return;
    }

    const payload = {
      event_id: eventId,
      sake_id: sakeId,
      serving_order: servingOrder ? Number(servingOrder) : null,
      sommelier_note: note || null,
    };

    const { error } = await supabaseBrowser
      .from("event_sakes")
      .upsert(payload, {
        onConflict: "event_id,sake_id",
      });

    if (error) {
      console.error("assign error:", error);
      setMessage("登録に失敗しました");
    } else {
      setMessage("イベントに追加しました");
      setSakeId("");
      setServingOrder("");
      setNote("");
    }

    setSaving(false);
  };

  if (loading) return <p>読み込み中...</p>;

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
      <h2>イベントに銘柄を追加</h2>

      {/* イベント選択 */}
      <div style={{ marginBottom: "12px" }}>
        <label>イベント</label>
        <select
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">選択してください</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
      </div>

      {/* 銘柄選択 */}
      <div style={{ marginBottom: "12px" }}>
        <label>銘柄</label>
        <select
          value={sakeId}
          onChange={(e) => setSakeId(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">選択してください</option>
          {sakes.map((sake) => (
            <option key={sake.id} value={sake.id}>
              {sake.name}
            </option>
          ))}
        </select>
      </div>

      {/* 提供順 */}
      <div style={{ marginBottom: "12px" }}>
        <label>提供順</label>
        <input
          type="number"
          value={servingOrder}
          onChange={(e) => setServingOrder(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder="1,2,3..."
        />
      </div>

      {/* コメント */}
      <div style={{ marginBottom: "12px" }}>
        <label>ソムリエコメント</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          style={{ width: "100%", padding: "8px" }}
          placeholder="提供時の説明など"
        />
      </div>

      <button onClick={handleSave} disabled={saving}>
        {saving ? "登録中..." : "追加する"}
      </button>

      {message && <p style={{ marginTop: "12px" }}>{message}</p>}
    </div>
  );
}