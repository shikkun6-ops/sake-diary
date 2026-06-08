import EventExcelImportForm from "@/components/forms/EventExcelImportForm";

export default function EventExcelImportPage() {

  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: 24 }}>
      <h1>イベントExcelインポート</h1>

      <p>
        Excelシートをアップロードし、イベント・酒・蔵元・イベント銘柄情報を
        importテーブルへ登録します。
      </p>

      <EventExcelImportForm />
    </main>
  );
}