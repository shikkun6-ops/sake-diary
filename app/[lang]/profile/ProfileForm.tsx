"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type ProfileFormProps = {
  userId: string;
  initialDisplayName: string;
};

export default function ProfileForm({
  userId,
  initialDisplayName,
}: ProfileFormProps) {
  const supabase = supabaseBrowser;
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    setMessage("");

    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      display_name: displayName,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("保存しました。");
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <label>
        表示名
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="例：田中さん"
          style={{
            display: "block",
            width: "100%",
            marginTop: 8,
            padding: 12,
            fontSize: 16,
          }}
        />
      </label>

      <button onClick={handleSave} style={{ padding: 12 }}>
        保存
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}