"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EventExcelImportForm(){
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!file) {
      setMessage("Excelファイルを選択してください。");
      return;
    }

    const isExcel =
      file.name.endsWith(".xlsx") ||
      file.name.endsWith(".xls") ||
      file.type.includes("spreadsheet");

    if (!isExcel) {
      setMessage("xlsx または xls ファイルを選択してください。");
      return;
    }

    setIsUploading(true);
    setMessage("アップロード中...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/admin/events/import/api`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        setMessage(result.error ?? "アップロードに失敗しました。");
        return;
      }

      router.push(
          `/admin/events/review/${result.batchId}`
    );

    } catch (error) {
      console.error(error);
      setMessage("アップロード処理中にエラーが発生しました。");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 8 }}>
          Excelファイル
        </label>

        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setMessage("");
          }}
        />
      </div>

      <button type="submit" disabled={isUploading}>
        {isUploading ? "アップロード中..." : "Excelをアップロード"}
      </button>

      {message && <p style={{ marginTop: 16 }}>{message}</p>}
    </form>
  );
}