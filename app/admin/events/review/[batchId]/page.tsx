import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { publishImport } from "./actions";

type PageProps = {
  params: Promise<{
    batchId: string;
  }>;
};

export default async function ImportReviewPage({ params }: PageProps) {
  const { batchId } = await params;
  const supabase = await createSupabaseServerClient();

  const [{ data: events }, { data: sakes }, { data: breweries }, { data: eventSakes }] =
    await Promise.all([
      supabase.from("import_events").select("*").eq("batch_id", batchId),
      supabase
        .from("import_sakes")
        .select("*")
        .eq("batch_id", batchId)
        .order("name", { ascending: true }),
      supabase
        .from("import_breweries")
        .select("*")
        .eq("batch_id", batchId)
        .order("name", { ascending: true }),
      supabase
        .from("import_event_sakes")
        .select("*")
        .eq("batch_id", batchId)
        .order("serving_order", { ascending: true }),
    ]);

  const event = events?.[0];

  const missingBrewerySakes =
    sakes?.filter((sake) => !sake.brewery_name) ?? [];

  const missingServingOrders =
    eventSakes?.filter((item) => item.serving_order == null) ?? [];

  const duplicateOrders =
    eventSakes
      ?.map((item) => item.serving_order)
      .filter((order, index, array) => order != null && array.indexOf(order) !== index) ??
    [];

  return (
    <main style={{ maxWidth: 1080, margin: "0 auto", padding: 24 }}>
      <h1>インポート内容確認</h1>

      <p style={{ color: "#666" }}>batch_id: {batchId}</p>

      <p>
        <Link href="/admin/events/import">← Excelアップロードに戻る</Link>
      </p>

      <section style={{ marginTop: 32 }}>
        <h2>イベント</h2>

        {!event ? (
          <p style={{ color: "red" }}>イベント情報が見つかりません。</p>
        ) : (
          <div style={{ border: "1px solid #ddd", padding: 16 }}>
            <p>
              <strong>タイトル：</strong>
              {event.title}
            </p>
            <p>
              <strong>開催日：</strong>
              {event.event_date}
            </p>
            <p>
              <strong>会場：</strong>
              {event.venue}
            </p>
            <p>
              <strong>主催：</strong>
              {event.host_name}
            </p>
            <p>
              <strong>説明：</strong>
              {event.description}
            </p>
          </div>
        )}
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>チェック</h2>

        <ul>
          <li>イベント：{events?.length ?? 0}件</li>
          <li>銘柄：{sakes?.length ?? 0}件</li>
          <li>蔵元：{breweries?.length ?? 0}件</li>
          <li>イベント銘柄：{eventSakes?.length ?? 0}件</li>
        </ul>

        {missingBrewerySakes.length > 0 && (
          <p style={{ color: "red" }}>
            蔵元名が未入力の銘柄があります：{missingBrewerySakes.length}件
          </p>
        )}

        {missingServingOrders.length > 0 && (
          <p style={{ color: "red" }}>
            serving_order が未入力の行があります：{missingServingOrders.length}件
          </p>
        )}

        {duplicateOrders.length > 0 && (
          <p style={{ color: "red" }}>
            serving_order が重複しています：{[...new Set(duplicateOrders)].join(", ")}
          </p>
        )}
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>イベント銘柄</h2>

        <table border={1} cellPadding={8} style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>順番</th>
              <th>銘柄</th>
              <th>ソムリエノート</th>
            </tr>
          </thead>
          <tbody>
            {eventSakes?.map((item, index) => (
              <tr key={`${item.sake_name}-${item.serving_order}-${index}`}>
                <td>{item.serving_order}</td>
                <td>{item.sake_name}</td>
                <td>{item.sommelier_note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>銘柄</h2>

        <table border={1} cellPadding={8} style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>銘柄</th>
              <th>蔵元</th>
              <th>種類</th>
              <th>酒米</th>
              <th>精米歩合</th>
              <th>日本酒度</th>
              <th>酸度</th>
            </tr>
          </thead>
          <tbody>
            {sakes?.map((sake, index) => (
              <tr key={`${sake.name}-${index}`}>
                <td>{sake.name}</td>
                <td>{sake.brewery_name}</td>
                <td>{sake.type_label}</td>
                <td>{sake.rice}</td>
                <td>{sake.polishing_ratio}</td>
                <td>{sake.sake_meter_value}</td>
                <td>{sake.acidity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>蔵元</h2>

        <table border={1} cellPadding={8} style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>蔵元</th>
              <th>郵便番号</th>
              <th>住所</th>
              <th>杜氏</th>
              <th>Web</th>
            </tr>
          </thead>
          <tbody>
            {breweries?.map((brewery, index) => (
              <tr key={`${brewery.name}-${index}`}>
                <td>{brewery.name}</td>
                <td>{brewery.postal_code}</td>
                <td>{brewery.address}</td>
                <td>{brewery.toji_name}</td>
                <td>{brewery.website_url}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid #ddd" }}>
        <form action={publishImport.bind(null, batchId)}>
            <button
              type="submit"
              style={{
                padding: "12px 20px",
                fontWeight: "bold",
                cursor: "pointer",
               }}
            >
                本テーブルへ反映
            </button>
        </form>
      </section>
    </main>
  );
}