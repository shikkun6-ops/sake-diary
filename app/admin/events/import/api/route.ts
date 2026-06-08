import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

type Row = Record<string, unknown>;

function text(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const v = String(value).trim();
  return v === "" ? null : v;
}

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;

  const normalized = String(value)
    .replace("%", "")
    .replace(",", "")
    .trim();

  const n = Number(normalized);
  return Number.isNaN(n) ? null : n;
}

function excelDateToText(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return null;

    const yyyy = parsed.y;
    const mm = String(parsed.m).padStart(2, "0");
    const dd = String(parsed.d).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  }

  return String(value).trim();
}

function makeObject(headers: unknown[], values: unknown[]): Row {
  const obj: Row = {};

  headers.forEach((header, index) => {
    const key = text(header);
    if (!key) return;

    obj[key] = values[index] ?? null;
  });

  return obj;
}

function uniqueByName<T extends { name: string | null }>(rows: T[]): T[] {
  const map = new Map<string, T>();

  for (const row of rows) {
    if (!row.name) continue;
    map.set(row.name, row);
  }

  return Array.from(map.values());
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Excelファイルが見つかりません。" },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();

  const workbook = XLSX.read(arrayBuffer, {
    type: "array",
    cellDates: true,
  });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: null,
    blankrows: true,
  });

  if (rawRows.length < 7) {
    return NextResponse.json(
      { error: "Excelの行数が不足しています。" },
      { status: 400 }
    );
  }

  const eventHeaders = rawRows[0];
  const eventValues = rawRows[2];
  const eventRow = makeObject(eventHeaders, eventValues);

  const itemHeaders = rawRows[4];
  const itemRows = rawRows.slice(6);

  const eventTitle = text(eventRow.event_title ?? eventRow.title);

  if (!eventTitle) {
    return NextResponse.json(
      { error: "イベント名 event_title が見つかりません。" },
      { status: 400 }
    );
  }

  const batchId = crypto.randomUUID();

  const importEvents = [
    {
      batch_id: batchId,
      title: eventTitle,
      venue: text(eventRow.venue),
      event_date: excelDateToText(eventRow.event_date),
      description: text(eventRow.description),
      host_name: text(eventRow.host_name),
    },
  ];

  const parsedRows = itemRows
    .map((row) => makeObject(itemHeaders, row))
    .filter((row) => text(row.sake_name));

    if (parsedRows.length === 0) {
  return NextResponse.json(
    {
      error:
        "酒データが読み取れません。5行目に sake_name カラムがあるか確認してください。",
    },
    { status: 400 }
  );
}

  const importEventSakes = parsedRows.map((row, index) => ({
    batch_id: batchId,
    event_id: text(row.event_id),
    event_title: eventTitle,
    sake_name: text(row.sake_name),
    serving_order: num(row.serving_order) ?? index + 1,
    sommelier_note: text(row.sommelier_note),
  }));

  const importSakes = parsedRows.map((row) => ({
    batch_id: batchId,
    name: text(row.sake_name),
    brewery_name: text(row.brewery_name),
    type_label: text(row.type_label),
    rice: text(row.rice),
    rice_note: text(row.rice_note),
    polishing_ratio: num(row.polishing_ratio),
    polishing_note: text(row.polishing_note),
    sake_meter_value: num(row.sake_meter_value),
    acidity: num(row.acidity),
    amino_acid: num(row.amino_acid),
    yeast: text(row.yeast),
    description: text(row.description),
    alcohol_percent: num(row.alcohol_percent),
  }));

  const importBreweries = uniqueByName(
    parsedRows.map((row) => ({
      batch_id: batchId,
      name: text(row.brewery_name),
      postal_code: text(row.postal_code),
      address: text(row.address),
      phone: text(row.phone),
      toji_name: text(row.toji_name),
      website_url: text(row.website_url),
    }))
  );

  const { error: eventError } = await supabase
    .from("import_events")
    .upsert(importEvents, {
      onConflict: "batch_id,title",
    });

  if (eventError) {
    return NextResponse.json(
      { error: `import_events登録失敗: ${eventError.message}` },
      { status: 500 }
    );
  }

  const { error: breweryError } = await supabase
    .from("import_breweries")
    .upsert(importBreweries, {
      onConflict: "batch_id,name",
    });

  if (breweryError) {
    return NextResponse.json(
      { error: `import_breweries登録失敗: ${breweryError.message}` },
      { status: 500 }
    );
  }

  const { error: sakeError } = await supabase
    .from("import_sakes")
    .upsert(importSakes, {
      onConflict: "batch_id,name",
    });

  if (sakeError) {
    return NextResponse.json(
      { error: `import_sakes登録失敗: ${sakeError.message}` },
      { status: 500 }
    );
  }

  const { error: eventSakeError } = await supabase
    .from("import_event_sakes")
    .upsert(importEventSakes, {
      onConflict: "batch_id,event_title,sake_name",
    });

  if (eventSakeError) {
    return NextResponse.json(
      { error: `import_event_sakes登録失敗: ${eventSakeError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    batchId,
    eventsCount: importEvents.length,
    sakesCount: importSakes.length,
    breweriesCount: importBreweries.length,
    eventSakesCount: importEventSakes.length,
  });
}